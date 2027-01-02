-- LiftLog accounts: one row per synced document, owned by one account.
-- Keys: "users" (the profile list), "data-<profile>" (workouts and
-- settings), "health-<profile>" (daily steps).
-- Paste this into Supabase > SQL Editor and press Run. It is safe to run again.

create table if not exists public.liftlog_docs (
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  key text not null check (key ~ '^[A-Za-z0-9_.-]{1,80}$'),
  doc jsonb not null,
  version bigint not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.liftlog_docs enable row level security;

-- Newer projects don't open new tables to signed-in users on their own.
grant select, insert, update, delete on public.liftlog_docs to authenticated;
revoke all on public.liftlog_docs from anon;

-- Each account can only see and change its own rows.
drop policy if exists "own docs read" on public.liftlog_docs;
drop policy if exists "own docs add" on public.liftlog_docs;
drop policy if exists "own docs change" on public.liftlog_docs;
drop policy if exists "own docs remove" on public.liftlog_docs;

create policy "own docs read" on public.liftlog_docs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own docs add" on public.liftlog_docs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own docs change" on public.liftlog_docs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "own docs remove" on public.liftlog_docs
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Delete account (the App Store requires it). Deleting only marks the
-- account; a daily job erases it 30 days later. Until then, signing in and
-- choosing to keep the account takes the mark off.
create table if not exists public.liftlog_deletions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  requested_at timestamptz not null default now()
);
alter table public.liftlog_deletions enable row level security;
revoke all on public.liftlog_deletions from anon, authenticated;

-- The old version erased the account on the spot.
drop function if exists public.delete_my_account();

-- Marks the account and returns the day it will be erased. Asking again
-- doesn't move the date.
create or replace function public.request_account_deletion()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  insert into public.liftlog_deletions (user_id) values (auth.uid())
  on conflict (user_id) do nothing;
  return (select requested_at + interval '30 days'
          from public.liftlog_deletions where user_id = auth.uid());
end;
$$;

create or replace function public.account_deletion_date()
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  select requested_at + interval '30 days' from public.liftlog_deletions
  where user_id = auth.uid();
$$;

create or replace function public.cancel_account_deletion()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.liftlog_deletions where user_id = auth.uid();
$$;

-- Removes the sign-in and, through the foreign keys, every row it owns.
-- Only the daily job may run this.
create or replace function public.erase_deleted_accounts()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id in (
    select user_id from public.liftlog_deletions
    where requested_at < now() - interval '30 days');
$$;

revoke execute on function public.request_account_deletion() from public, anon;
revoke execute on function public.account_deletion_date() from public, anon;
revoke execute on function public.cancel_account_deletion() from public, anon;
revoke execute on function public.erase_deleted_accounts() from public, anon, authenticated;
grant execute on function public.request_account_deletion() to authenticated;
grant execute on function public.account_deletion_date() to authenticated;
grant execute on function public.cancel_account_deletion() to authenticated;

-- Every day at 09:10 UTC. Scheduling it again under the same name replaces it.
create extension if not exists pg_cron;
select cron.schedule('liftlog-erase-deleted-accounts', '10 9 * * *',
  'select public.erase_deleted_accounts()');

-- Steps from an iPhone Shortcut (for the website / home-screen app).
-- Each account can make one step key in Settings > Apple Health. The
-- Shortcut sends "yyyy-MM-dd,count" lines with that key to add_steps,
-- which keeps the higher count for each day in the "health-<profile>" row.
-- Only a hash of the key is stored.
create table if not exists public.liftlog_step_keys (
  user_id uuid primary key references auth.users (id) on delete cascade,
  key_hash text not null unique,
  profile text not null check (profile ~ '^[A-Za-z0-9_.-]{1,60}$'),
  created_at timestamptz not null default now(),
  last_used timestamptz
);
alter table public.liftlog_step_keys enable row level security;
revoke all on public.liftlog_step_keys from anon, authenticated;

create or replace function public.set_step_key(p_key text, p_profile text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if length(coalesce(p_key, '')) < 24 then raise exception 'Key is too short.'; end if;
  insert into public.liftlog_step_keys (user_id, key_hash, profile)
  values (auth.uid(), encode(sha256(convert_to(p_key, 'UTF8')), 'hex'), p_profile)
  on conflict (user_id) do update
    set key_hash = excluded.key_hash, profile = excluded.profile,
        created_at = now(), last_used = null;
end;
$$;

create or replace function public.step_key_info()
returns table (created_at timestamptz, last_used timestamptz)
language sql
security definer
set search_path = ''
as $$
  select created_at, last_used from public.liftlog_step_keys
  where user_id = auth.uid();
$$;

create or replace function public.remove_step_key()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.liftlog_step_keys where user_id = auth.uid();
$$;

-- Called by the Shortcut. Returns how many days it received.
create or replace function public.add_steps(step_key text, steps text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  k record;
  got jsonb := '{}'::jsonb;
  line text;
  m text[];
  n integer;
  d text;
  cur jsonb;
  merged jsonb;
  changed integer := 0;
  row_key text;
begin
  select s.user_id, s.profile into k from public.liftlog_step_keys s
  where s.key_hash = encode(sha256(convert_to(coalesce(step_key, ''), 'UTF8')), 'hex');
  if not found then
    raise exception 'Unknown step key. Make a new one in LiftLog > Settings > Apple Health.';
  end if;
  if length(coalesce(steps, '')) > 200000 then raise exception 'Too much data.'; end if;
  foreach line in array regexp_split_to_array(coalesce(steps, ''), E'\r?\n') loop
    m := regexp_match(btrim(line), '^(\d{4}-\d{2}-\d{2})\s*[,;\t]\s*([0-9][0-9.,]*)');
    if m is not null then
      n := round(replace(regexp_replace(m[2], ',(\d{3})', '\1', 'g'), ',', '.')::numeric);
      if n >= 0 and n < 1000000 and (not (got ? m[1]) or (got ->> m[1])::integer < n) then
        got := got || jsonb_build_object(m[1], n);
      end if;
    end if;
  end loop;
  row_key := 'health-' || k.profile;
  select doc into cur from public.liftlog_docs
  where user_id = k.user_id and key = row_key for update;
  merged := coalesce(cur -> 'steps', '{}'::jsonb);
  for d, n in select e.key, e.value::integer from jsonb_each_text(got) e loop
    if not (merged ? d) or (merged ->> d)::numeric < n then
      merged := merged || jsonb_build_object(d, n);
      changed := changed + 1;
    end if;
  end loop;
  if changed > 0 then
    if cur is null then
      insert into public.liftlog_docs (user_id, key, doc)
      values (k.user_id, row_key, jsonb_build_object('steps', merged));
    else
      update public.liftlog_docs
      set doc = jsonb_set(cur, '{steps}', merged), version = version + 1, updated_at = now()
      where user_id = k.user_id and key = row_key;
    end if;
  end if;
  update public.liftlog_step_keys set last_used = now() where user_id = k.user_id;
  return (select count(*) from jsonb_object_keys(got));
end;
$$;

revoke execute on function public.set_step_key(text, text) from public, anon;
revoke execute on function public.step_key_info() from public, anon;
revoke execute on function public.remove_step_key() from public, anon;
grant execute on function public.set_step_key(text, text) to authenticated;
grant execute on function public.step_key_info() to authenticated;
grant execute on function public.remove_step_key() to authenticated;
grant execute on function public.add_steps(text, text) to anon, authenticated;
