-- =====================================================================
-- Preisotter – Premium alarms + "best time to fuel" (version 1, 12 Dec)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again.
--
-- 1) fuel_alerts       "tell me when station X has fuel Y below Z" (+ new columns)
-- 2) push_tokens       which phone gets the push for which user
-- 3) fuel_price_history  real prices of watched stations, every 15 min, 30 days
-- 4) the 15-minute timer (pg_cron) that calls the website
--
-- ⚠ Step 4 at the very bottom needs YOUR secret. Replace PASTE_CRON_SECRET_HERE
--   with the same value you put into Vercel as CRON_SECRET.
-- =====================================================================

-- 1) Fuel alerts ------------------------------------------------------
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

-- New: the server writes the latest price it saw, so the app can show it
alter table public.fuel_alerts add column if not exists last_price numeric(5, 3);
alter table public.fuel_alerts add column if not exists last_checked_at timestamptz;
alter table public.fuel_alerts add column if not exists notified_price numeric(5, 3);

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

create or replace function public.limit_fuel_alerts()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- (changing an existing alarm doesn't count as a new one)
  if (select count(*) from public.fuel_alerts
      where user_id = new.user_id
        and not (station_id = new.station_id and fuel_type = new.fuel_type)) >= 20 then
    raise exception 'fuel_alerts_limit_reached';
  end if;
  return new;
end;
$$;
drop trigger if exists fuel_alerts_limit on public.fuel_alerts;
create trigger fuel_alerts_limit before insert on public.fuel_alerts
  for each row execute function public.limit_fuel_alerts();

grant select, insert, update, delete on public.fuel_alerts to authenticated;

-- 2) Push tokens ------------------------------------------------------
create table if not exists public.push_tokens (
  token      text primary key check (char_length(token) <= 200),
  user_id    uuid not null references auth.users (id) on delete cascade,
  platform   text check (platform in ('ios', 'android')),
  lang       text not null default 'de' check (lang in ('de', 'en')),
  updated_at timestamptz not null default now()
);
create index if not exists push_tokens_user on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;
drop policy if exists "read own tokens" on public.push_tokens;
create policy "read own tokens" on public.push_tokens
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "delete own tokens" on public.push_tokens;
create policy "delete own tokens" on public.push_tokens
  for delete to authenticated using ((select auth.uid()) = user_id);
grant select, delete on public.push_tokens to authenticated;

-- The app calls this after login. A phone belongs to the last user who
-- logged in on it (so a shared phone never gets someone else's alarms).
create or replace function public.register_push_token(p_token text, p_platform text, p_lang text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  if p_token is null or char_length(p_token) > 200 or p_token not like 'ExponentPushToken[%' then
    raise exception 'bad_token';
  end if;
  insert into public.push_tokens (token, user_id, platform, lang, updated_at)
  values (p_token, auth.uid(),
          case when p_platform in ('ios', 'android') then p_platform end,
          case when p_lang = 'en' then 'en' else 'de' end,
          now())
  on conflict (token) do update
    set user_id = excluded.user_id, platform = excluded.platform,
        lang = excluded.lang, updated_at = now();
  -- max. 5 phones per user: drop the oldest
  delete from public.push_tokens
  where user_id = auth.uid()
    and token not in (select token from public.push_tokens
                      where user_id = auth.uid() order by updated_at desc limit 5);
end;
$$;
revoke all on function public.register_push_token(text, text, text) from public, anon;
grant execute on function public.register_push_token(text, text, text) to authenticated;

-- 3) Price history (only the server writes and reads it) -------------
create table if not exists public.fuel_price_history (
  station_id text not null,
  at         timestamptz not null default now(),
  e5         numeric(5, 3),
  e10        numeric(5, 3),
  diesel     numeric(5, 3),
  primary key (station_id, at)
);
alter table public.fuel_price_history enable row level security;
-- No policies on purpose: only the secret server key can read/write.

-- 4) The 15-minute timer ---------------------------------------------
create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
begin
  perform cron.unschedule('preisblick-fuel-check');
exception when others then null; -- not scheduled yet
end $$;

select cron.schedule(
  'preisblick-fuel-check',
  '*/15 * * * *',
  $cron$
  select net.http_post(
    url := 'https://your-app.vercel.app/api/cron/fuel-check',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer PASTE_CRON_SECRET_HERE'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
  $cron$
);

-- Check: should list the job
select jobname, schedule, active from cron.job where jobname = 'preisblick-fuel-check';
