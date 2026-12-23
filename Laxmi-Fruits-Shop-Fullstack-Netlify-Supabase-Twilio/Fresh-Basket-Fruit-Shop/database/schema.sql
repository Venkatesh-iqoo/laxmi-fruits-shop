-- Run this once in Supabase Dashboard > SQL Editor > New query.
-- This table stores hashed network identifiers for OTP request throttling.
-- It does not store phone numbers or OTP codes.

create table if not exists public.admin_otp_rate_limits (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_otp_rate_limits_ip_created_idx
  on public.admin_otp_rate_limits (ip_hash, created_at desc);

alter table public.admin_otp_rate_limits enable row level security;
revoke all on table public.admin_otp_rate_limits from anon, authenticated;
grant all on table public.admin_otp_rate_limits to service_role;
