import { after } from "next/server";
import { NextResponse } from "next/server";
import { getAccommodationProvider } from "@/lib/accommodation";
import { findBestCombinations } from "@/lib/combinator";
import { getFlightProvider } from "@/lib/flights";
import { logSearch } from "@/lib/supabase";
import { searchQuerySchema } from "@/lib/validation";
import type { SearchQuery } from "@/types/domain";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON" }, { status: 400 });
  }

  const parsed = searchQuerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search parameters", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const query: SearchQuery = parsed.data;

  try {
    const result = await findBestCombinations(query, getFlightProvider(), getAccommodationProvider());

    // Log the search after the response is sent — never delays or risks the
    // actual search result (logSearch also swallows its own errors).
    after(() => logSearch(query, result));

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("[api/search] combinator failure:", error);
    return NextResponse.json({ error: "Search failed. Please try again." }, { status: 500 });
  }
}
