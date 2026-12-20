-- =====================================================================
-- Fair Price Check – cache for the free OpenStreetMap search (version 1)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- Normal mode asks the free OpenStreetMap servers only once per area and
-- keeps the answer here for 7 days, so later searches are instant.
-- (OpenStreetMap data may be stored; Google data may NOT – none is here.)
-- =====================================================================

create table if not exists public.osm_cache (
  key        text primary key check (char_length(key) <= 100),
  data       jsonb not null,
  created_at timestamptz not null default now()
);

-- RLS on and NO policies: only the website server (secret key) can use it
alter table public.osm_cache enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on public.osm_cache to service_role;

-- Check: should show osm_cache with rowsecurity = true
select tablename, rowsecurity from pg_tables
where schemaname = 'public' and tablename = 'osm_cache';
