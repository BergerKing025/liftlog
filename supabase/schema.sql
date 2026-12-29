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

-- Delete account (the App Store requires it). Removes the sign-in and,
-- through the foreign key, every row above.
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
