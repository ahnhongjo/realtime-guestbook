create extension if not exists "pgcrypto";

create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 40),
  message text not null check (char_length(trim(message)) between 1 and 280),
  asset_type text not null check (asset_type in ('photo', 'drawing')),
  asset_url text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.guestbook_entries(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 1 and 40),
  content text not null check (char_length(trim(content)) between 1 and 280),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists guestbook_entries_created_at_idx
  on public.guestbook_entries (created_at desc);

create index if not exists comments_entry_id_created_at_idx
  on public.comments (entry_id, created_at asc);

alter table public.guestbook_entries enable row level security;
alter table public.comments enable row level security;

create policy "public can read guestbook entries"
  on public.guestbook_entries
  for select
  using (true);

create policy "public can create guestbook entries"
  on public.guestbook_entries
  for insert
  with check (true);

create policy "public can read comments"
  on public.comments
  for select
  using (true);

create policy "public can create comments"
  on public.comments
  for insert
  with check (true);
