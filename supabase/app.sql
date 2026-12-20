-- =====================================================================
-- Fair Price Check – app tables (version 1)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again: it only creates what doesn't exist yet.
--
-- Independent of schema.sql / seed.sql / nightly.sql (the older
-- "submissions" plan) – those are NOT needed for this.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) profiles: one row per user (created automatically at sign-up)
--    Premium is stored here later. Users can READ their own row,
--    but can NOT change it – only the server may set premium_until,
--    so nobody can make themselves Premium from the app.
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  premium_until timestamptz            -- null = no Premium
);

alter table public.profiles enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

-- Create the profile row automatically when someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for accounts that already exist (e.g. your test account)
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;


-- ---------------------------------------------------------------------
-- 2) favorites: saved fuel stations, restaurants, gyms and sights
--
--    kind    = what it is
--    ref_id  = its ID at the source:
--                fuel_station → Tankerkönig station id
--                restaurant / gym → Google place_id
--                activity → id from lib/data/activities.ts
--    label   = name to show in the list.
--              ⚠ Leave it EMPTY for restaurants and gyms: Google's terms
--              only allow storing the place_id, not names or addresses.
--              The app loads those live from Google when needed.
--
--    Each user only sees, adds and deletes their OWN favorites.
--    Deleting the account deletes the favorites too (on delete cascade).
-- ---------------------------------------------------------------------
create table if not exists public.favorites (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  kind       text not null
             check (kind in ('fuel_station', 'restaurant', 'gym', 'activity')),
  ref_id     text not null check (char_length(ref_id) between 1 and 300),
  city_id    text check (char_length(city_id) <= 50),
  label      text check (char_length(label) <= 200),
  lat        double precision,
  lng        double precision,
  created_at timestamptz not null default now(),
  unique (user_id, kind, ref_id)   -- no duplicates
);

create index if not exists favorites_user_idx
  on public.favorites (user_id, created_at desc);

alter table public.favorites enable row level security;

drop policy if exists "read own favorites" on public.favorites;
create policy "read own favorites" on public.favorites
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "add own favorites" on public.favorites;
create policy "add own favorites" on public.favorites
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "delete own favorites" on public.favorites;
create policy "delete own favorites" on public.favorites
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Max. 200 favorites per user (protects the free database plan)
create or replace function public.limit_favorites()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.favorites where user_id = new.user_id) >= 200 then
    raise exception 'favorites_limit_reached';
  end if;
  return new;
end;
$$;

drop trigger if exists favorites_limit on public.favorites;
create trigger favorites_limit
  before insert on public.favorites
  for each row execute function public.limit_favorites();


-- ---------------------------------------------------------------------
-- Check: should list "favorites" and "profiles", both with RLS = true
-- ---------------------------------------------------------------------
select tablename, rowsecurity
from pg_tables
where schemaname = 'public' and tablename in ('profiles', 'favorites');

-- Allow logged-in users to reach the tables (the RLS rules above still decide WHICH rows)
grant usage on schema public to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select on public.profiles to authenticated;
