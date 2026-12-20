-- Fair Price Check – database schema (plan: "Database design", 6 tables).
-- Apply in the Supabase SQL editor of an EU-region project.
-- The MVP serves seed data bundled in the app (lib/data/*); switch
-- lib/pricing.ts to read reference_prices once this is populated.

create table cities (
  id text primary key,
  name text not null,
  state text not null,
  lat double precision not null,
  lng double precision not null,
  active boolean not null default true
);

create table zones (
  id text primary key,
  city_id text not null references cities (id),
  name_de text not null,
  name_en text not null,
  type text not null check (type in ('tourist', 'transit', 'normal')),
  polygon jsonb
);

create table items (
  id text primary key,
  category text not null check (category in ('taxi', 'fuel', 'food', 'drink', 'seasonal')),
  name_de text not null,
  name_en text not null,
  unit text not null
);

create table reference_prices (
  item_id text not null references items (id),
  zone_id text not null references zones (id),
  min numeric(10, 2) not null,
  typical numeric(10, 2) not null,
  max numeric(10, 2) not null,
  sample_count integer not null default 0,
  source text not null check (source in ('official', 'seed', 'users')),
  updated_at timestamptz not null default now(),
  primary key (item_id, zone_id)
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  item_id text not null references items (id),
  zone_id text not null references zones (id),
  price numeric(10, 2) not null check (price > 0),
  paid_at timestamptz not null default now(),
  user_id uuid references auth.users (id),
  photo_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table taxi_tariffs (
  city_id text primary key references cities (id),
  base_fare numeric(10, 2) not null,
  per_km numeric(10, 2) not null,
  per_hour_waiting numeric(10, 2) not null,
  surcharges jsonb not null default '{}',
  valid_from date not null,
  source_url text not null
);

-- Row level security: reads are public, submissions need a login.
alter table cities enable row level security;
alter table zones enable row level security;
alter table items enable row level security;
alter table reference_prices enable row level security;
alter table submissions enable row level security;
alter table taxi_tariffs enable row level security;

create policy "public read" on cities for select using (true);
create policy "public read" on zones for select using (true);
create policy "public read" on items for select using (true);
create policy "public read" on reference_prices for select using (true);
create policy "public read" on taxi_tariffs for select using (true);

create policy "own submissions" on submissions
  for select using (auth.uid() = user_id);
create policy "authenticated insert" on submissions
  for insert with check (auth.uid() = user_id);
