# Travel Budget Finder

Enter an origin, destination, date range, and a total budget — the app
combines flights and accommodation to find combinations that fit, or the
closest available option if nothing does.

## Setup

```bash
npm install
cp .env.example .env.local   # optional — see below
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No `.env.local` is
required to run locally: the app defaults to mock flight/accommodation data
and simply skips Supabase logging if it isn't configured.

## Architecture

- `lib/flights/` and `lib/accommodation/` — one `FlightProvider` /
  `AccommodationProvider` interface per domain (`types.ts`), a mock
  implementation (`mock.ts`) used by default, and a stub real implementation
  (`kiwi.ts` / `booking.ts`) not yet wired up. `index.ts` in each folder is
  the single factory (`getFlightProvider()` / `getAccommodationProvider()`)
  that the rest of the app depends on — swapping mock data for the real Kiwi
  Tequila / Booking.com Affiliate APIs later is a change contained to those
  two `index.ts` files plus filling in `kiwi.ts` / `booking.ts`.
- `lib/combinator.ts` — the core budget-splitting algorithm: takes the
  cheapest N flights, computes remaining budget per flight, filters
  accommodation offers that fit, and falls back to the closest overall
  option (with a stated overage) if nothing fits. This is the product's
  differentiating logic.
- `app/api/search/route.ts` — the single orchestration endpoint the search
  form calls; it validates input (`lib/validation.ts`), runs the combinator,
  and logs the search to Supabase after responding (`lib/supabase.ts`).
- `app/page.tsx` + `components/` — a single-page search form and results UI.

Kiwi Tequila and Booking.com Affiliate API access are not yet wired up
(production access needs approval — see `KIWI_API_KEY` / `BOOKING_API_KEY`
in `.env.example`). Until then, `USE_MOCK_PROVIDERS` defaults to using
realistic mock data so the UI and combinatorics logic are fully testable.

## Testing the mock data

Two searches to see both main result states (any origin/dates work; nights
= days between depart/return):

- **Fits your budget**: destination e.g. `Norway`, budget `500`, a few
  nights — the cheap end of the mock flight/hotel range comfortably fits,
  so you'll see a `ResultsList` of several combos.
- **Nearest miss**: same destination, budget `150`, 5 nights — even the
  cheapest flight + cheapest stay exceeds it, so you'll see the
  `NearestMissBanner` with a computed overage instead.
- **No results**: destination `NOWHERE` (case-insensitive) — the mock
  providers deliberately return an empty list, exercising the `noFlights`
  path.

## Supabase

`supabase/schema.sql` has the draft schema — currently just a `searches`
table logging each search and its result status, for product analytics.
Create a project at [supabase.com](https://supabase.com), run that SQL in
the SQL editor, and fill in `NEXT_PUBLIC_SUPABASE_URL` /
`SUPABASE_SERVICE_ROLE_KEY` in `.env.local` to start logging.

A `search_results_cache` table is deliberately not created yet — it's
sketched as a comment in `supabase/schema.sql`, to be added once real
Kiwi/Booking rate limits make caching worthwhile.

## What's not built yet

- Real Kiwi Tequila / Booking.com API calls (interfaces exist, `kiwi.ts` and
  `booking.ts` are stubs that throw until implemented).
- Auth / user accounts.
- Beta-signup email capture (needs its own GDPR opt-in flow — see
  `CONTEXT.md`).
- Vercel deploy configuration (manual step via the Vercel dashboard/CLI).
- Automated tests (`lib/combinator.ts`'s pure helpers — `computeNights`,
  `buildCombosForFlight`, `sortCombos`, `pickNearestMiss` — are written to
  be easy to unit test with Vitest whenever that's added).
- The `search_results_cache` table (see above).
