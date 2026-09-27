-- Public endpoint limits are keyed by an HMAC of the trusted client IP.
-- Raw IP addresses are never stored. Only the service role can use this table.
create table if not exists public.api_rate_limits (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);

create index if not exists api_rate_limits_window_started_idx
  on public.api_rate_limits (window_started_at);

alter table public.api_rate_limits enable row level security;
revoke all on public.api_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.api_rate_limits to service_role;

create or replace function public.consume_public_rate_limits(
  p_key_hashes text[],
  p_limits integer[],
  p_window_seconds integer
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  observed_count integer;
  allowed boolean := true;
  should_prune boolean := false;
  item_index integer;
begin
  if p_key_hashes is null
    or p_limits is null
    or p_window_seconds is null
    or pg_catalog.cardinality(p_key_hashes) < 1
    or pg_catalog.cardinality(p_key_hashes) > 4
    or pg_catalog.cardinality(p_key_hashes) <> pg_catalog.cardinality(p_limits)
    or p_window_seconds < 1
    or exists (select 1 from pg_catalog.unnest(p_key_hashes) as item(key_hash) where item.key_hash is null or item.key_hash !~ '^[0-9a-f]{64}$')
    or exists (select 1 from pg_catalog.unnest(p_limits) as item(request_limit) where item.request_limit is null or item.request_limit < 1)
  then
    raise exception 'invalid rate limit parameters';
  end if;

  for item_index in 1..pg_catalog.cardinality(p_key_hashes) loop
    insert into public.api_rate_limits as limits (key_hash, window_started_at, request_count)
    values (p_key_hashes[item_index], pg_catalog.now(), 1)
    on conflict (key_hash) do update
    set window_started_at = case
          when limits.window_started_at + pg_catalog.make_interval(secs => p_window_seconds) <= pg_catalog.now()
          then pg_catalog.now()
          else limits.window_started_at
        end,
        request_count = case
          when limits.window_started_at + pg_catalog.make_interval(secs => p_window_seconds) <= pg_catalog.now()
          then 1
          else limits.request_count + 1
        end
    returning request_count into observed_count;

    if observed_count > p_limits[item_index] then allowed := false; end if;
    if observed_count % 200 = 0 then should_prune := true; end if;
  end loop;

  if should_prune then
    delete from public.api_rate_limits
    where window_started_at < pg_catalog.now() - interval '1 day';
  end if;

  return allowed;
end;
$$;

revoke all on function public.consume_public_rate_limits(text[], integer[], integer) from public, anon, authenticated;
grant execute on function public.consume_public_rate_limits(text[], integer[], integer) to service_role;
