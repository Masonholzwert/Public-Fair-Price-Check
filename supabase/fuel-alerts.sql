-- =====================================================================
-- Fair Price Check – fuel price alerts (Premium extra, version 1)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- One row = "tell me when station X has fuel type Y below price Z".
-- Each user only sees and changes their own alerts (RLS).
-- =====================================================================

create table if not exists public.fuel_alerts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                   references auth.users (id) on delete cascade,
  station_id       text not null check (char_length(station_id) <= 50),
  station_label    text check (char_length(station_label) <= 200),
  fuel_type        text not null check (fuel_type in ('e5', 'e10', 'diesel')),
  target_price     numeric(5, 3) not null check (target_price > 0 and target_price < 5),
  last_notified_at timestamptz,
  created_at       timestamptz not null default now(),
  unique (user_id, station_id, fuel_type)
);

alter table public.fuel_alerts enable row level security;

drop policy if exists "read own alerts" on public.fuel_alerts;
create policy "read own alerts" on public.fuel_alerts
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "add own alerts" on public.fuel_alerts;
create policy "add own alerts" on public.fuel_alerts
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "change own alerts" on public.fuel_alerts;
create policy "change own alerts" on public.fuel_alerts
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "delete own alerts" on public.fuel_alerts;
create policy "delete own alerts" on public.fuel_alerts
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Max. 20 alerts per user
create or replace function public.limit_fuel_alerts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.fuel_alerts where user_id = new.user_id) >= 20 then
    raise exception 'fuel_alerts_limit_reached';
  end if;
  return new;
end;
$$;

drop trigger if exists fuel_alerts_limit on public.fuel_alerts;
create trigger fuel_alerts_limit
  before insert on public.fuel_alerts
  for each row execute function public.limit_fuel_alerts();

grant select, insert, update, delete on public.fuel_alerts to authenticated;

-- Check: should show fuel_alerts with rowsecurity = true
select tablename, rowsecurity from pg_tables
where schemaname = 'public' and tablename = 'fuel_alerts';
