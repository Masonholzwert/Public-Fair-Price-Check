-- =====================================================================
-- Fair Price Check – Premium / Normal modes + admin (version 1)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- Needs supabase/app.sql (profiles table) to have been run before.
-- =====================================================================


-- 1) Admin flag on profiles.
--    Users can still only READ their own profile (policy from app.sql),
--    so nobody can make themselves admin or Premium from the app.
alter table public.profiles
  add column if not exists is_admin boolean not null default false;


-- 2) Global switches (exactly one row, id = 1).
--    guest_plan       = mode for website visitors who are not logged in
--    everyone_premium = true → every user gets Premium (for tests or a promo)
--    RLS on and NO policies: only the website server (secret key) can read
--    or change it.
create table if not exists public.app_settings (
  id               int primary key default 1 check (id = 1),
  guest_plan       text not null default 'normal'
                   check (guest_plan in ('normal', 'premium')),
  everyone_premium boolean not null default false,
  updated_at       timestamptz not null default now()
);

alter table public.app_settings enable row level security;

insert into public.app_settings (id) values (1)
on conflict (id) do nothing;


-- 3) The website server (secret key = service_role) needs these
grant usage on schema public to service_role;
grant select, update on public.profiles to service_role;
grant select, update on public.app_settings to service_role;


-- 4) Make YOURSELF admin.
--    ⚠ Replace YOUR-EMAIL with the email you log in to the app with.
update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');


-- Check: your account should show is_admin = true
select u.email, p.is_admin, p.premium_until
from public.profiles p
join auth.users u on u.id = p.id
where p.is_admin;
