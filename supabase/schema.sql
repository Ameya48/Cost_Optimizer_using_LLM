-- Meterline Supabase Schema
-- Run this in your Supabase SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  workload jsonb not null,
  results jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  spend_band text,
  report_id uuid references public.reports(id) on delete set null,
  alert_opt_in boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.reports enable row level security;
alter table public.leads enable row level security;

-- Public can read reports by slug (reports contain no PII)
create policy "Public can read reports"
  on public.reports
  for select
  to anon, authenticated
  using (true);

-- Browser/anon can NEVER read leads (only service_role bypasses RLS)
-- No select policy on public.leads.
