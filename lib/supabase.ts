import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CombinatorResult, SearchQuery } from "@/types/domain";

let serverClient: SupabaseClient | null | undefined;

/**
 * Server-side Supabase client using the service-role key, for logging
 * searches from `app/api/search/route.ts`. Never import this from a client
 * component — the service-role key must never reach the browser bundle.
 *
 * Returns `null` (memoized) when Supabase isn't configured, so local dev
 * works without a Supabase project — callers must handle the `null` case
 * rather than assuming a client always exists.
 */
function getSupabaseServerClient(): SupabaseClient | null {
  if (serverClient !== undefined) return serverClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    serverClient = null;
    return serverClient;
  }

  serverClient = createClient(url, key, {
    auth: { persistSession: false },
  });
  return serverClient;
}

/**
 * Fire-and-forget logging of a search + its result into the `searches` table.
 * Deliberately swallows all errors (missing config, network failure, RLS
 * denial) so a Supabase hiccup never breaks the actual search response —
 * see the "Supabase" section of the README.
 */
export async function logSearch(query: SearchQuery, result: CombinatorResult): Promise<void> {
  const client = getSupabaseServerClient();
  if (!client) return;

  try {
    await client.from("searches").insert({
      origin: query.origin,
      destination: query.destination,
      depart_date: query.departDate,
      return_date: query.returnDate,
      total_budget: query.totalBudget,
      currency: query.currency ?? "EUR",
      sort_by: query.sortBy ?? "cheapest",
      result_status: result.status,
      result_summary: summarizeResult(result),
    });
  } catch (error) {
    console.warn("[supabase] failed to log search (non-fatal):", error);
  }
}

function summarizeResult(result: CombinatorResult): Record<string, unknown> | null {
  switch (result.status) {
    case "fits":
      return { comboCount: result.combos.length, cheapestTotal: result.combos[0]?.totalCost };
    case "nearestMiss":
      return { totalCost: result.combo.totalCost, overage: result.overage };
    case "noFlights":
    case "noAccommodation":
      return null;
  }
}
