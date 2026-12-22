-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- Project: https://puxxsomarrtxgkybrayt.supabase.co

create table if not exists public.maharaja_store (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.maharaja_store enable row level security;

grant usage on schema public to anon, authenticated;
grant all on table public.maharaja_store to anon, authenticated;

drop policy if exists "Allow anon read maharaja_store" on public.maharaja_store;
create policy "Allow anon read maharaja_store"
  on public.maharaja_store
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow anon upsert maharaja_store" on public.maharaja_store;
create policy "Allow anon upsert maharaja_store"
  on public.maharaja_store
  for all
  to anon, authenticated
  using (true)
  with check (true);

-- Enable Realtime for live Admin -> Website sync
alter publication supabase_realtime add table public.maharaja_store;
