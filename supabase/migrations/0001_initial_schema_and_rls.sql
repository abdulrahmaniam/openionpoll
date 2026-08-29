-- ============================================================
-- opinionPoll - Initial schema, Row Level Security, and integrity
-- Apply via: supabase db push   (or paste into the SQL editor)
-- Idempotent: safe to run against an existing database.
-- ============================================================

-- ------------------------------------------------------------
-- Tables
-- ------------------------------------------------------------

create table if not exists public.forms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Form',
  description text,
  response_mode text not null default 'anonymous'
    check (response_mode in ('anonymous', 'collect_email', 'verified_email')),
  limit_one_response boolean not null default false,
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms(id) on delete cascade,
  respondent_email text,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists responses_form_id_idx on public.responses (form_id);
create index if not exists responses_form_created_idx on public.responses (form_id, created_at desc);
create index if not exists forms_user_id_idx on public.forms (user_id);

-- ------------------------------------------------------------
-- Data API grants (expose tables to the REST client)
-- ------------------------------------------------------------

grant select on public.forms to anon, authenticated;
grant insert, select, update, delete on public.forms to authenticated;
grant select on public.responses to authenticated;
-- Inserts into responses are performed server-side with the service role.
-- Anonymous clients are NOT granted insert on responses.
revoke insert, update, delete on public.responses from anon, authenticated;

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------

alter table public.forms enable row level security;
alter table public.responses enable row level security;

-- Forms:
-- Anyone can read a form by id (public share links are the product model).
drop policy if exists "Public forms are readable" on public.forms;
create policy "Public forms are readable" on public.forms
  for select to anon, authenticated
  using (true);

drop policy if exists "Users can create forms" on public.forms;
create policy "Users can create forms" on public.forms
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own forms" on public.forms;
create policy "Users can update their own forms" on public.forms
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own forms" on public.forms;
create policy "Users can delete their own forms" on public.forms
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Responses:
-- Owners can read responses for their forms. Inserts are server-side only.
drop policy if exists "Owners can read their form responses" on public.responses;
create policy "Owners can read their form responses" on public.responses
  for select to authenticated
  using (
    exists (
      select 1 from public.forms
      where forms.id = responses.form_id
        and forms.user_id = (select auth.uid())
    )
  );

-- ------------------------------------------------------------
-- limit_one_response enforcement (database-level backstop)
-- ------------------------------------------------------------
-- SECURITY DEFINER is intentional here: the trigger must count responses
-- across all rows regardless of the current user's RLS visibility. The
-- function body is fully confined to the public schema via search_path.

create or replace function public.enforce_limit_one_response()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  form_limit boolean;
begin
  select limit_one_response into form_limit
  from public.forms
  where id = new.form_id;

  if form_limit then
    if exists (
      select 1 from public.responses
      where form_id = new.form_id
        and (new.respondent_email is null or respondent_email = new.respondent_email)
    ) then
      raise exception 'limit_one_response';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_limit_one_response_trg on public.responses;
create trigger enforce_limit_one_response_trg
  before insert on public.responses
  for each row execute function public.enforce_limit_one_response();
