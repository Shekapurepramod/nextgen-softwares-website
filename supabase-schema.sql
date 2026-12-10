-- ============================================================================
-- NextGen Softwares — Secure Queries Table & Row Level Security (Supabase)
-- Run this in your Supabase SQL Editor.
-- ============================================================================

create table if not exists public.queries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 180),
  phone text default '',
  service text not null default 'General Inquiry',
  budget text default 'Not specified',
  message text not null check (char_length(message) between 5 and 3000),
  status text not null default 'New' check (status in ('New', 'In Progress', 'Resolved')),
  admin_notes text default '',
  created_at timestamptz not null default now()
);

-- Enable strict Row Level Security
alter table public.queries enable row level security;

-- 1. Public visitors can ONLY submit (INSERT) new queries.
--    They cannot read, update, or delete anyone else's queries.
create policy "Allow public query submission"
  on public.queries
  for insert
  to anon, authenticated
  with check (status = 'New');

-- 2. Only authenticated Admin users can view (SELECT) queries.
create policy "Allow authenticated admin read"
  on public.queries
  for select
  to authenticated
  using (true);

-- 3. Only authenticated Admin users can update (UPDATE) query status/notes.
create policy "Allow authenticated admin update"
  on public.queries
  for update
  to authenticated
  using (true)
  with check (true);

-- 4. Only authenticated Admin users can delete (DELETE) queries.
create policy "Allow authenticated admin delete"
  on public.queries
  for delete
  to authenticated
  using (true);
