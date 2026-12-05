-- Minasan Supabase schema
-- Run in Supabase Dashboard → SQL Editor, or via `supabase db push`.
-- The frontend only ever uses the public anon key; RLS below is the authority.

create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Reject malformed or unexpectedly large client payloads at the database edge.
alter table public.progress drop constraint if exists progress_data_object;
alter table public.progress add constraint progress_data_object
  check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 262144);

alter table public.progress enable row level security;

-- Do not expose table access to signed-out visitors. Authenticated users can
-- only use rows whose user_id matches their JWT subject.
revoke all on table public.progress from anon;
revoke all on table public.progress from authenticated;
grant select, insert, update, delete on table public.progress to authenticated;

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "progress_insert_own" on public.progress;
create policy "progress_insert_own" on public.progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "progress_update_own" on public.progress;
create policy "progress_update_own" on public.progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "progress_delete_own" on public.progress;
create policy "progress_delete_own" on public.progress
  for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists progress_set_updated_at on public.progress;
create trigger progress_set_updated_at
  before update on public.progress
  for each row execute function public.set_updated_at();
