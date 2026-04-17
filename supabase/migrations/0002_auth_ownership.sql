create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 40),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;

create or replace function public.set_current_timestamp_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_current_timestamp_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  fallback_name text;
begin
  fallback_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(split_part(new.email, '@', 1), ''),
    'Guest'
  );

  insert into public.profiles (id, display_name)
  values (new.id, left(fallback_name, 40))
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

insert into public.profiles (id, display_name)
select
  users.id,
  left(
    coalesce(
      nullif(trim(users.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(users.email, '@', 1), ''),
      'Guest'
    ),
    40
  )
from auth.users as users
on conflict (id) do nothing;

alter table public.guestbook_entries
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists storage_path text;

alter table public.comments
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists guestbook_entries_user_id_idx
  on public.guestbook_entries (user_id);

create index if not exists comments_user_id_idx
  on public.comments (user_id);

update public.guestbook_entries
set storage_path = regexp_replace(
  asset_url,
  '^https?://[^/]+/storage/v1/object/public/[^/]+/',
  ''
)
where storage_path is null
  and asset_url ~ '^https?://[^/]+/storage/v1/object/public/[^/]+/.+';

drop policy if exists "public can create guestbook entries" on public.guestbook_entries;
create policy "authenticated users can create their own guestbook entries"
  on public.guestbook_entries
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "owners can update their guestbook entries"
  on public.guestbook_entries
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owners can delete their guestbook entries"
  on public.guestbook_entries
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "public can create comments" on public.comments;
create policy "authenticated users can create their own comments"
  on public.comments
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "owners can update their comments"
  on public.comments
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owners can delete their comments"
  on public.comments
  for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "profiles are publicly readable"
  on public.profiles
  for select
  using (true);

create policy "users can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

create policy "users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

insert into storage.buckets (id, name, public)
values ('guestbook-assets', 'guestbook-assets', true)
on conflict (id) do nothing;

create policy "public can read guestbook assets"
  on storage.objects
  for select
  using (bucket_id = 'guestbook-assets');

create policy "authenticated users can upload guestbook assets"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'guestbook-assets'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "owners can update their guestbook assets"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'guestbook-assets'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = auth.uid()::text
  )
  with check (
    bucket_id = 'guestbook-assets'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "owners can delete their guestbook assets"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'guestbook-assets'
    and (storage.foldername(name))[1] = 'users'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
