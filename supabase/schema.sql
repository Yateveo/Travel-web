-- Travel Budget Finder — Supabase schema (draft)
--
-- Run this in the Supabase SQL editor (or via `supabase db push` once the
-- Supabase CLI is set up) against a new project. This is a minimal MVP
-- schema, expected to evolve once real usage patterns emerge.

create table if not exists public.searches (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  origin text not null,
  destination text not null,
  depart_date date not null,
  return_date date not null,
  total_budget numeric(10, 2) not null,
  currency text not null default 'EUR',
  sort_by text not null,
  result_status text not null, -- 'fits' | 'nearestMiss' | 'noFlights' | 'noAccommodation'
  result_summary jsonb,
  user_email text
);

comment on table public.searches is
  'One row per search submitted via POST /api/search, logged fire-and-forget for product analytics. No auth/user accounts yet, so user_email is always null for now.';

-- NOT created yet: a `search_results_cache` table (cache_key, provider,
-- payload jsonb, expires_at) to cache Kiwi/Booking responses once real API
-- integration exists. Deferred until real provider rate limits are known —
-- see the "What's not built yet" section of the README.
