-- =====================================================================
-- Fair Price Check – Feedback ("my city is missing" + general feedback)
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again.
-- =====================================================================

create table if not exists public.feedback (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  -- 'city' = "my city is missing", 'idea' = idea/wish, 'bug' = something is wrong, 'other'
  kind        text not null default 'other'
              check (kind in ('city', 'idea', 'bug', 'other')),
  city        text check (char_length(city) <= 80),
  message     text check (char_length(message) <= 2000),
  email       text check (char_length(email) <= 200),   -- only if the person wants an answer
  user_id     uuid references auth.users (id) on delete set null,
  source      text not null default 'web' check (source in ('web', 'mac', 'app')),
  locale      text check (char_length(locale) <= 5),
  ip_hash     text,                                    -- for the spam limit only (no real IP stored)
  done        boolean not null default false,
  check (city is not null or message is not null)
);

create index if not exists feedback_created_idx on public.feedback (created_at desc);
create index if not exists feedback_ip_idx on public.feedback (ip_hash, created_at desc);

-- RLS on and NO policies: nobody can read or write this table with the
-- public key. Only the website server (secret key) saves new feedback
-- (with a spam limit) and only admins see it on /en/admin.
alter table public.feedback enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on public.feedback to service_role;

-- Check: should show 0 rows the first time
select count(*) as feedback_rows from public.feedback;
