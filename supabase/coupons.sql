-- Stride Run × iWarehouse coupons (Supabase, free tier)
-- Run this whole file once in Supabase → SQL Editor. Then run the PRIVATE seed file
-- (stride_run_coupons_seed.sql, never commit it) to load the 1,000 codes, and add a staff PIN (bottom).
--
-- Security model
--  * The game only has the public "anon" key, so every table below has row-level security ON and NO policies:
--    nobody can read, list or change coupons directly.
--  * The game and the staff page can only call the three functions at the bottom of this file.
--  * claim_coupon hands out ONE unissued code: max 1 per device per 30 days and a daily cap for everybody.
--  * check_coupon / redeem_coupon need a staff PIN; wrong PINs are throttled.
--  * The discount itself is worked out here, from the purchase amount, so the rules can't be changed in a browser:
--      ₱10,000 – ₱19,999  → ₱100 off
--      ₱20,000 and up     → ₱200 off (maximum)
--      under ₱10,000      → not valid

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.coupons (
  coupon_number   text primary key,                 -- IW-SR-0001
  redemption_code text not null unique,             -- IW-XXXX-XXXX-XXXX
  status          text not null default 'UNISSUED' check (status in ('UNISSUED', 'ISSUED', 'REDEEMED', 'VOID')),
  reward          int,                              -- pesos off, set when redeemed
  issued_at       timestamptz,
  redeemed_at     timestamptz,
  branch          text,                             -- where it was redeemed
  device          text,                             -- random id of the browser it was issued to
  player          text,                             -- player name shown in the game
  expires_at      timestamptz,
  purchase_amount int
);
alter table public.coupons enable row level security;
create index if not exists coupons_status_idx on public.coupons (status, coupon_number);
create index if not exists coupons_device_idx on public.coupons (device, issued_at);

create table if not exists public.coupon_settings (
  id         int primary key default 1 check (id = 1),
  active     boolean not null default true,         -- set false to pause the promo
  daily_cap  int not null default 30,               -- coupons handed out per 24 h, for everybody together
  valid_days int not null default 30,               -- how long a coupon stays valid after it's issued
  promo_ends timestamptz                            -- optional hard end date of the promo
);
insert into public.coupon_settings (id) values (1) on conflict (id) do nothing;
alter table public.coupon_settings enable row level security;

create table if not exists public.staff_pins (
  id       serial primary key,
  pin_hash text not null,
  label    text not null                            -- e.g. 'SM North branch'
);
alter table public.staff_pins enable row level security;

create table if not exists public.staff_failures (at timestamptz not null default now());
alter table public.staff_failures enable row level security;

-- internal: returns the staff label for a PIN, or null (and records the failure). Not callable from the browser.
create or replace function public.staff_label(p_pin text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare lbl text;
begin
  if (select count(*) from staff_failures where at > now() - interval '10 minutes') >= 20 then
    raise exception 'locked' using hint = 'Too many wrong PINs. Wait 10 minutes.';
  end if;
  select label into lbl from staff_pins where pin_hash = crypt(coalesce(p_pin, ''), pin_hash) limit 1;
  if lbl is null then insert into staff_failures default values; end if;
  return lbl;
end $$;

-- game: give this device one coupon (or tell it why not)
create or replace function public.claim_coupon(p_device text, p_player text) returns json
language plpgsql security definer set search_path = public as $$
declare s coupon_settings; c coupons;
begin
  select * into s from coupon_settings where id = 1;
  if not s.active or (s.promo_ends is not null and now() > s.promo_ends) then
    return json_build_object('ok', false, 'reason', 'paused');
  end if;
  if p_device is null or p_device !~ '^[A-Za-z0-9-]{16,64}$' then
    return json_build_object('ok', false, 'reason', 'bad_request');
  end if;
  -- one per device per 30 days: hand back the one it already has
  select * into c from coupons where device = p_device and issued_at > now() - interval '30 days' order by issued_at desc limit 1;
  if found then
    return json_build_object('ok', false, 'reason', 'monthly_limit', 'coupon_number', c.coupon_number,
      'code', c.redemption_code, 'expires_at', c.expires_at, 'status', c.status);
  end if;
  if (select count(*) from coupons where issued_at > now() - interval '1 day') >= s.daily_cap then
    return json_build_object('ok', false, 'reason', 'daily_limit');
  end if;
  select * into c from coupons where status = 'UNISSUED' order by coupon_number limit 1 for update skip locked;
  if not found then return json_build_object('ok', false, 'reason', 'sold_out'); end if;
  update coupons set status = 'ISSUED', issued_at = now(), device = p_device,
    player = left(regexp_replace(coalesce(p_player, ''), '[^[:print:]]', '', 'g'), 20),
    expires_at = now() + make_interval(days => s.valid_days)
  where coupon_number = c.coupon_number returning * into c;
  return json_build_object('ok', true, 'coupon_number', c.coupon_number, 'code', c.redemption_code, 'expires_at', c.expires_at);
end $$;

-- staff: look a coupon up
create or replace function public.check_coupon(p_code text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare lbl text; c coupons;
begin
  lbl := staff_label(p_pin);
  if lbl is null then return json_build_object('ok', false, 'reason', 'bad_pin'); end if;
  select * into c from coupons where redemption_code = upper(trim(p_code)) or coupon_number = upper(trim(p_code));
  if not found then return json_build_object('ok', false, 'reason', 'not_found'); end if;
  return json_build_object('ok', true, 'coupon_number', c.coupon_number, 'code', c.redemption_code,
    'status', case when c.status = 'ISSUED' and c.expires_at < now() then 'EXPIRED' else c.status end,
    'player', c.player, 'issued_at', c.issued_at, 'expires_at', c.expires_at,
    'redeemed_at', c.redeemed_at, 'branch', c.branch, 'reward', c.reward, 'purchase_amount', c.purchase_amount);
end $$;

-- staff: use a coupon on a purchase; returns the discount
create or replace function public.redeem_coupon(p_code text, p_pin text, p_amount int, p_branch text) returns json
language plpgsql security definer set search_path = public as $$
declare lbl text; c coupons; r int;
begin
  lbl := staff_label(p_pin);
  if lbl is null then return json_build_object('ok', false, 'reason', 'bad_pin'); end if;
  select * into c from coupons where redemption_code = upper(trim(p_code)) or coupon_number = upper(trim(p_code)) for update;
  if not found then return json_build_object('ok', false, 'reason', 'not_found'); end if;
  if c.status = 'REDEEMED' then
    return json_build_object('ok', false, 'reason', 'already_redeemed', 'redeemed_at', c.redeemed_at, 'branch', c.branch, 'reward', c.reward);
  end if;
  if c.status <> 'ISSUED' then return json_build_object('ok', false, 'reason', 'not_issued', 'status', c.status); end if;
  if c.expires_at < now() then return json_build_object('ok', false, 'reason', 'expired', 'expires_at', c.expires_at); end if;
  if p_amount is null or p_amount < 10000 then return json_build_object('ok', false, 'reason', 'below_minimum'); end if;
  r := case when p_amount >= 20000 then 200 else 100 end;
  update coupons set status = 'REDEEMED', redeemed_at = now(), reward = r, purchase_amount = p_amount,
    branch = left(coalesce(nullif(trim(p_branch), ''), lbl), 60)
  where coupon_number = c.coupon_number returning * into c;
  return json_build_object('ok', true, 'coupon_number', c.coupon_number, 'reward', r, 'branch', c.branch, 'redeemed_at', c.redeemed_at);
end $$;

-- only the three entry points are callable with the public key
revoke all on function public.staff_label(text) from public, anon, authenticated;
revoke all on function public.claim_coupon(text, text) from public;
revoke all on function public.check_coupon(text, text) from public;
revoke all on function public.redeem_coupon(text, text, int, text) from public;
grant execute on function public.claim_coupon(text, text) to anon;
grant execute on function public.check_coupon(text, text) to anon;
grant execute on function public.redeem_coupon(text, text, int, text) to anon;

-- ── Add a staff PIN (one per branch is easiest). Use 6+ digits and keep it private. ──
-- insert into public.staff_pins (pin_hash, label) values (extensions.crypt('482913', extensions.gen_salt('bf')), 'Main branch');
--
-- ── Useful admin queries (run in the SQL Editor) ──
-- select status, count(*) from coupons group by status;                      -- how many are left
-- select * from coupons where status = 'REDEEMED' order by redeemed_at desc;  -- redemption log
-- update coupon_settings set active = false;                                  -- pause the promo
-- update coupon_settings set daily_cap = 50, promo_ends = '2027-01-31';       -- change the limits
-- Export: Table Editor → coupons → Export to CSV (same columns as your original sheet, plus a few).
