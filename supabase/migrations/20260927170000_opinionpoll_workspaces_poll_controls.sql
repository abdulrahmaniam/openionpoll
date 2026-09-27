-- Organization workspaces, poll lifecycle, optional AI analysis, and safe public capture.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'My workspace' check (char_length(name) between 1 and 120),
  slug text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('owner', 'admin', 'editor', 'analyst')),
  joined_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table if not exists public.workspace_invites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  email text not null check (email = lower(email)),
  role text not null check (role in ('admin', 'editor', 'analyst')),
  token_hash text not null unique,
  invited_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.forms
  add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade,
  add column if not exists ai_analysis_enabled boolean not null default false;

-- Preserve legacy share links when this column is first introduced. New polls
-- still default to drafts, and rerunning the migration never republishes drafts.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'forms' and column_name = 'status'
  ) then
    alter table public.forms
      add column status text not null default 'open'
      check (status in ('draft', 'open', 'closed'));
    alter table public.forms alter column status set default 'draft';
  end if;
end;
$$;

alter table public.responses
  add column if not exists respondent_user_id uuid references auth.users(id) on delete set null;

-- Give existing owners a workspace and keep their existing polls in it.
insert into public.workspaces (name, slug, created_by)
select 'My workspace', 'workspace-' || u.id::text, u.id
from auth.users u
where not exists (
  select 1 from public.workspace_members wm where wm.user_id = u.id
)
on conflict (slug) do nothing;

insert into public.workspace_members (workspace_id, user_id, role)
select w.id, w.created_by, 'owner'
from public.workspaces w
on conflict (workspace_id, user_id) do nothing;

update public.forms f
set workspace_id = wm.workspace_id
from public.workspace_members wm
where f.workspace_id is null
  and wm.user_id = f.user_id
  and wm.role = 'owner';

alter table public.forms alter column workspace_id set not null;
create index if not exists forms_workspace_created_idx on public.forms (workspace_id, created_at desc);
create index if not exists responses_form_user_idx on public.responses (form_id, respondent_user_id);
create index if not exists workspace_members_user_idx on public.workspace_members (user_id, workspace_id);

create table if not exists public.ai_daily_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_day date not null default (now() at time zone 'utc')::date,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, usage_day)
);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.workspace_invites enable row level security;
alter table public.ai_daily_usage enable row level security;
revoke all on public.ai_daily_usage, public.workspace_invites from anon, authenticated;
grant select, insert, update on public.ai_daily_usage to service_role;
grant select, insert, update on public.workspace_invites to service_role;

create or replace function private.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace and wm.user_id = (select auth.uid())
  );
$$;

create or replace function private.can_manage_workspace(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner', 'admin')
  );
$$;

create or replace function private.owns_workspace(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspaces w
    where w.id = target_workspace and w.created_by = (select auth.uid())
  );
$$;

revoke all on function private.is_workspace_member(uuid) from public, anon;
revoke all on function private.can_manage_workspace(uuid) from public, anon;
revoke all on function private.owns_workspace(uuid) from public, anon;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.can_manage_workspace(uuid) to authenticated;
grant execute on function private.owns_workspace(uuid) to authenticated;

-- Keep poll ownership/workspace immutable from client updates and reserve AI
-- analysis consent changes for the poll creator or workspace owners/admins.
create or replace function private.guard_poll_security_settings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    if old.user_id is distinct from new.user_id or old.workspace_id is distinct from new.workspace_id then
      raise exception 'poll_owner_and_workspace_are_immutable';
    end if;

    if old.ai_analysis_enabled is distinct from new.ai_analysis_enabled
       and old.user_id <> (select auth.uid())
       and not (select private.can_manage_workspace(old.workspace_id)) then
      raise exception 'only_poll_owner_or_workspace_admin_can_change_ai_consent';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function private.guard_poll_security_settings() from public, anon, authenticated;
drop trigger if exists guard_poll_security_settings_trg on public.forms;
create trigger guard_poll_security_settings_trg
  before update on public.forms
  for each row execute function private.guard_poll_security_settings();

drop policy if exists "Workspace members can view their workspace" on public.workspaces;
create policy "Workspace members can view their workspace" on public.workspaces
  for select to authenticated using ((select private.is_workspace_member(id)));
drop policy if exists "Workspace admins can update their workspace" on public.workspaces;
create policy "Workspace admins can update their workspace" on public.workspaces
  for update to authenticated
  using ((select private.can_manage_workspace(id)))
  with check ((select private.can_manage_workspace(id)));
drop policy if exists "Users can create a workspace" on public.workspaces;
create policy "Users can create a workspace" on public.workspaces
  for insert to authenticated with check (created_by = (select auth.uid()));

drop policy if exists "Members can view workspace membership" on public.workspace_members;
create policy "Members can view workspace membership" on public.workspace_members
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_workspace_member(workspace_id)));
drop policy if exists "Admins can add workspace members" on public.workspace_members;
create policy "Admins can add workspace members" on public.workspace_members
  for insert to authenticated
  with check (
    (role <> 'owner' and (select private.can_manage_workspace(workspace_id)))
    or (
      role = 'owner'
      and user_id = (select auth.uid())
      and (select private.owns_workspace(workspace_id))
    )
  );
drop policy if exists "Admins can change workspace members" on public.workspace_members;
create policy "Admins can change workspace members" on public.workspace_members
  for update to authenticated
  using (role <> 'owner' and (select private.can_manage_workspace(workspace_id)))
  with check (role <> 'owner' and (select private.can_manage_workspace(workspace_id)));
drop policy if exists "Admins can remove workspace members" on public.workspace_members;
create policy "Admins can remove workspace members" on public.workspace_members
  for delete to authenticated
  using (role <> 'owner' and (select private.can_manage_workspace(workspace_id)));

drop policy if exists "Workspace admins can read invites" on public.workspace_invites;
create policy "Workspace admins can read invites" on public.workspace_invites
  for select to authenticated using ((select private.can_manage_workspace(workspace_id)));

-- Workspaces are created for new accounts without exposing a callable privileged RPC.
create or replace function private.create_default_workspace()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_workspace_id uuid;
  workspace_slug text;
begin
  workspace_slug := 'workspace-' || new.id::text;
  insert into public.workspaces (name, slug, created_by)
  values ('My workspace', workspace_slug, new.id)
  on conflict (slug) do update set slug = excluded.slug
  returning id into new_workspace_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_workspace_id, new.id, 'owner')
  on conflict (workspace_id, user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists create_default_workspace_after_signup on auth.users;
create trigger create_default_workspace_after_signup
  after insert on auth.users
  for each row execute function private.create_default_workspace();
revoke all on function private.create_default_workspace() from public, anon, authenticated;

drop policy if exists "Public forms are readable" on public.forms;
drop policy if exists "Users can create forms" on public.forms;
drop policy if exists "Users can update their own forms" on public.forms;
drop policy if exists "Users can delete their own forms" on public.forms;

create policy "Published polls are publicly readable" on public.forms
  for select to anon using (status in ('open', 'closed'));
create policy "Members can view workspace polls" on public.forms
  for select to authenticated
  using (status = 'open' or (select private.is_workspace_member(workspace_id)));
-- Public participants go through a minimal server route so row metadata never
-- becomes selectable through the anonymous Data API role.
revoke select on public.forms from anon;
create policy "Editors can create workspace polls" on public.forms
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = forms.workspace_id
        and wm.user_id = (select auth.uid())
        and wm.role in ('owner', 'admin', 'editor')
    )
  );
create policy "Editors can update workspace polls" on public.forms
  for update to authenticated
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = forms.workspace_id
        and wm.user_id = (select auth.uid())
        and wm.role in ('owner', 'admin', 'editor')
    )
  )
  with check (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = forms.workspace_id
        and wm.user_id = (select auth.uid())
        and wm.role in ('owner', 'admin', 'editor')
    )
  );
create policy "Admins can delete workspace polls" on public.forms
  for delete to authenticated
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.workspace_id = forms.workspace_id
        and wm.user_id = (select auth.uid())
        and wm.role in ('owner', 'admin')
    )
  );

drop policy if exists "Owners can read their form responses" on public.responses;
create policy "Workspace members can read poll responses" on public.responses
  for select to authenticated
  using (
    exists (
      select 1 from public.forms f
      where f.id = responses.form_id
        and (select private.is_workspace_member(f.workspace_id))
    )
  );

-- Enforce the one-account rule with a transaction lock so parallel requests cannot race.
create or replace function public.enforce_limit_one_response()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  form_limit boolean;
  form_status text;
begin
  -- Serialize against poll closure so a response cannot slip in after an
  -- organizer ends the poll while the request is being submitted.
  select f.limit_one_response, f.status into form_limit, form_status
  from public.forms f where f.id = new.form_id
  for update;

  if form_status is distinct from 'open' then
    raise exception 'poll_not_open';
  end if;

  if form_limit then
    if new.respondent_user_id is null then
      raise exception 'limit_one_response_auth_required';
    end if;

    perform pg_advisory_xact_lock(hashtextextended(new.form_id::text || ':' || new.respondent_user_id::text, 0));
    if exists (
      select 1 from public.responses r
      where r.form_id = new.form_id and r.respondent_user_id = new.respondent_user_id
    ) then
      raise exception 'limit_one_response';
    end if;
  end if;
  return new;
end;
$$;

-- Keep the trigger-only privileged function unavailable through the Data API.
revoke all on function public.enforce_limit_one_response() from public, anon, authenticated;

create or replace function public.consume_ai_daily_quota(p_user_id uuid, p_limit integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  updated_count integer;
begin
  insert into public.ai_daily_usage (user_id, usage_day, request_count)
  values (p_user_id, (now() at time zone 'utc')::date, 1)
  on conflict (user_id, usage_day)
  do update set request_count = public.ai_daily_usage.request_count + 1
  where public.ai_daily_usage.request_count < p_limit
  returning request_count into updated_count;
  return updated_count is not null;
end;
$$;
revoke all on function public.consume_ai_daily_quota(uuid, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_daily_quota(uuid, integer) to service_role;

-- Anonymous marketing capture tables, now owned by this unified Next.js project.
create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  created_at timestamptz not null default now()
);
create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);
-- The retired static site's table constrained these fields more narrowly.
-- Make this migration compatible with databases where that legacy migration ran.
alter table public.contact_submissions drop constraint if exists contact_subject_check;
alter table public.contact_submissions drop constraint if exists contact_message_length_check;
alter table public.waitlist_signups enable row level security;
alter table public.contact_submissions enable row level security;
revoke all on public.waitlist_signups, public.contact_submissions from anon, authenticated;
grant insert on public.waitlist_signups, public.contact_submissions to service_role;
grant select, update on public.workspaces to authenticated;
grant insert on public.workspaces to authenticated;
grant select, insert, update, delete on public.workspace_members to authenticated;
