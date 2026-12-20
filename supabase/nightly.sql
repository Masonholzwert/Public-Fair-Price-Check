-- Nightly reference-price recalculation (plan: "How a reference price is
-- recalculated"). Apply after schema.sql; schedule with pg_cron below.
--
-- Algorithm per item and zone:
--   1. Approved submissions from the last 90 days
--   2. Drop outliers below the 10th or above the 90th percentile
--   3. typical = median, min = 25th percentile, max = 75th percentile
--   4. Below 5 submissions, keep the existing (seed) value — the app
--      shows "limited data" whenever sample_count < 5

create or replace function recalc_reference_prices()
returns void
language sql
security definer
set search_path = public
as $$
  with recent as (
    select item_id, zone_id, price
    from submissions
    where status = 'approved'
      and paid_at > now() - interval '90 days'
  ),
  bounds as (
    select
      item_id,
      zone_id,
      percentile_cont(0.10) within group (order by price) as p10,
      percentile_cont(0.90) within group (order by price) as p90,
      count(*) as n
    from recent
    group by item_id, zone_id
    having count(*) >= 5
  ),
  filtered as (
    select r.item_id, r.zone_id, r.price, b.n
    from recent r
    join bounds b using (item_id, zone_id)
    where r.price between b.p10 and b.p90
  ),
  stats as (
    select
      item_id,
      zone_id,
      round(percentile_cont(0.25) within group (order by price)::numeric, 2) as min,
      round(percentile_cont(0.50) within group (order by price)::numeric, 2) as typical,
      round(percentile_cont(0.75) within group (order by price)::numeric, 2) as max,
      max(n) as sample_count
    from filtered
    group by item_id, zone_id
  )
  insert into reference_prices (item_id, zone_id, min, typical, max, sample_count, source, updated_at)
  select item_id, zone_id, min, typical, max, sample_count, 'users', now()
  from stats
  on conflict (item_id, zone_id) do update set
    min = excluded.min,
    typical = excluded.typical,
    max = excluded.max,
    sample_count = excluded.sample_count,
    source = excluded.source,
    updated_at = excluded.updated_at;
$$;

-- Schedule: every night at 03:15 Berlin time is 01:15/02:15 UTC depending
-- on DST; 02:15 UTC is a fine compromise. Enable the pg_cron extension
-- first (Supabase dashboard → Database → Extensions → pg_cron).
-- select cron.schedule('recalc-reference-prices', '15 2 * * *', 'select recalc_reference_prices()');
