-- Stride Run V4: the World leaderboards (scores and Virtual Marathon distances).
-- Paste all of this into Supabase → SQL Editor → New query, and click Run. Safe to run again.
-- Everything here is public by design: names, scores and distances that players choose to post.

-- 1. game scores (the 🌍 World tab on the leaderboard)
create table if not exists scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 14),
  score int not null check (score between 0 and 200000),
  mode text not null check (mode in ('endless','w2','w5')),
  level int default 1,
  created_at timestamptz default now()
);
alter table scores enable row level security;
drop policy if exists "anyone can read" on scores;
drop policy if exists "anyone can add" on scores;
create policy "anyone can read" on scores for select using (true);
create policy "anyone can add" on scores for insert with check (true);

-- 2. Virtual Marathon runs (posted from the results screen, camera runs only)
create table if not exists runs (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 14),
  metres int not null check (metres between 100 and 50000),
  secs int not null check (secs between 20 and 36000),
  steps int not null check (steps between 50 and 100000),
  created_at timestamptz not null default now(),
  check (metres::float / secs < 7)                -- quicker than 25 km/h is not jogging in place
);
alter table runs enable row level security;
drop policy if exists "anyone can read runs" on runs;
drop policy if exists "anyone can add runs" on runs;
create policy "anyone can read runs" on runs for select using (true);
create policy "anyone can add runs" on runs for insert with check (true);

-- 3. this week's distance per runner (weeks start Monday, Philippine time)
create or replace view runs_week with (security_invoker = true) as
  select name, round(sum(metres) / 1000.0, 2) as km, count(*) as runs
  from runs
  where created_at >= (date_trunc('week', now() at time zone 'Asia/Manila') at time zone 'Asia/Manila')
  group by name;
grant select on runs_week to anon;
