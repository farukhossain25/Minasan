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

-- ---------------------------------------------------------------------------
-- Minasan content management (/foisal420)
-- Public visitors may read published content. Only an authenticated user whose
-- Supabase app_metadata.role is "admin" may change it. Keep the service-role
-- key out of the browser; the frontend uses the anon key + RLS only.
-- ---------------------------------------------------------------------------
create table if not exists public.content_documents (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.content_documents drop constraint if exists content_documents_key_allowed;
alter table public.content_documents add constraint content_documents_key_allowed
  check (key in ('lessons', 'kana', 'kanji', 'prefectures', 'settings', 'mock_questions', 'hidden_content'));
alter table public.content_documents drop constraint if exists content_documents_data_valid;
alter table public.content_documents add constraint content_documents_data_valid
  check (
    jsonb_typeof(data) in ('object', 'array')
    and pg_column_size(data) <= 4194304
  );
alter table public.content_documents enable row level security;

revoke all on table public.content_documents from anon;
revoke all on table public.content_documents from authenticated;
grant select on table public.content_documents to anon;
grant select on table public.content_documents to authenticated;
grant insert, update, delete on table public.content_documents to authenticated;

drop policy if exists "content_documents_public_read" on public.content_documents;
create policy "content_documents_public_read" on public.content_documents
  for select to anon, authenticated
  using (true);

drop policy if exists "content_documents_admin_insert" on public.content_documents;
create policy "content_documents_admin_insert" on public.content_documents
  for insert to authenticated
  with check (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false));

drop policy if exists "content_documents_admin_update" on public.content_documents;
create policy "content_documents_admin_update" on public.content_documents
  for update to authenticated
  using (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false))
  with check (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false));

drop policy if exists "content_documents_admin_delete" on public.content_documents;
create policy "content_documents_admin_delete" on public.content_documents
  for delete to authenticated
  using (coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false));

drop trigger if exists content_documents_set_updated_at on public.content_documents;
create trigger content_documents_set_updated_at
  before update on public.content_documents
  for each row execute function public.set_updated_at();

-- Public video bucket for admin-managed destination intros.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'videos',
  'videos',
  true,
  104857600,
  array['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "videos_public_read" on storage.objects;
create policy "videos_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'videos');

drop policy if exists "videos_admin_insert" on storage.objects;
create policy "videos_admin_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'videos'
    and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
  );

drop policy if exists "videos_admin_update" on storage.objects;
create policy "videos_admin_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'videos'
    and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
  );

drop policy if exists "videos_admin_delete" on storage.objects;
create policy "videos_admin_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'videos'
    and coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
  );

-- Profile photos. Each authenticated user can write only inside the folder
-- named after their auth uid; anyone can read the resulting public avatar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'avatars');

drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- To make a Supabase user an administrator, first sign in once at /auth, then
-- run with that account's email:
-- update auth.users
--   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
--   where email = 'admin@example.com';
-- The user must sign out/in once so their JWT receives the new app_metadata.
