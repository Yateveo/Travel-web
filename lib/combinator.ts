import type { AccommodationOffer, AccommodationProvider } from "@/lib/accommodation/types";
import type { FlightOffer, FlightProvider } from "@/lib/flights/types";
import type { CombinatorResult, ComboResult, SearchQuery } from "@/types/domain";

const DEFAULT_MAX_FLIGHTS_TO_EXPAND = 10;
const DEFAULT_MAX_COMBOS_RETURNED = 20;
const MS_PER_DAY = 1000 * 60 * 60 * 24;

export type CombinatorOptions = {
  /** How many of the cheapest flights to expand into accommodation searches. */
  maxFlightsToExpand?: number;
  /** Cap on the number of combos returned in a "fits" result. */
  maxCombosReturned?: number;
};

/** Whole nights between two ISO dates. Minimum of 1 to avoid division-by-zero-ish nonsense. */
export function computeNights(departDate: string, returnDate: string): number {
  const nights = Math.round(
    (new Date(returnDate).getTime() - new Date(departDate).getTime()) / MS_PER_DAY
  );
  return Math.max(1, nights);
}

function buildCombo(flight: FlightOffer, accommodation: AccommodationOffer, nights: number, totalBudget: number): ComboResult {
  const accommodationTotalCost = Math.round(accommodation.pricePerNight * nights * 100) / 100;
  const totalCost = Math.round((flight.price + accommodationTotalCost) * 100) / 100;
  return {
    flight,
    accommodation,
    nights,
    accommodationTotalCost,
    totalCost,
    budgetRemaining: Math.round((totalBudget - totalCost) * 100) / 100,
  };
}

/**
 * For a single flight, split its accommodation offers into ones that fit the
 * remaining budget and, if none fit, the cheapest one available (a nearest-miss
 * candidate for this flight).
 */
export function buildCombosForFlight(
  flight: FlightOffer,
  accommodationOffers: AccommodationOffer[],
  totalBudget: number,
  nights: number
): { fitting: ComboResult[]; cheapestOverall?: ComboResult } {
  const remainingBudget = totalBudget - flight.price;

  if (accommodationOffers.length === 0) {
    return { fitting: [] };
  }

  if (remainingBudget <= 0) {
    // The flight alone meets or exceeds the budget — still keep the cheapest
    // stay as a nearest-miss candidate so this flight can compete for
    // "closest overall option" if nothing anywhere fits.
    const cheapest = accommodationOffers.reduce((min, offer) =>
      offer.pricePerNight < min.pricePerNight ? offer : min
    );
    return { fitting: [], cheapestOverall: buildCombo(flight, cheapest, nights, totalBudget) };
  }

  const fitting: ComboResult[] = [];
  let cheapestOverall: ComboResult | undefined;

  for (const offer of accommodationOffers) {
    const combo = buildCombo(flight, offer, nights, totalBudget);
    if (combo.accommodationTotalCost <= remainingBudget) {
      fitting.push(combo);
    }
    if (!cheapestOverall || combo.totalCost < cheapestOverall.totalCost) {
      cheapestOverall = combo;
    }
  }

  return { fitting, cheapestOverall: fitting.length > 0 ? undefined : cheapestOverall };
}

export function sortCombos(combos: ComboResult[], sortBy: SearchQuery["sortBy"]): ComboResult[] {
  const sorted = [...combos];
  if (sortBy === "bestValue") {
    // Placeholder scoring heuristic: prioritize accommodation guest rating,
    // then cheapest total as a tiebreaker. Refine once real Booking.com data
    // (review count, star category, location score) is available.
    sorted.sort((a, b) => b.accommodation.rating - a.accommodation.rating || a.totalCost - b.totalCost);
  } else {
    sorted.sort((a, b) => a.totalCost - b.totalCost);
  }
  return sorted;
}

export function pickNearestMiss(
  candidates: ComboResult[]
): { combo: ComboResult; overage: number } | undefined {
  if (candidates.length === 0) return undefined;
  const combo = candidates.reduce((min, c) => (c.totalCost < min.totalCost ? c : min));
  // budgetRemaining = totalBudget - totalCost, which is negative here (over budget).
  const overage = Math.round(Math.abs(combo.budgetRemaining) * 100) / 100;
  return { combo, overage };
}

/**
 * Core combinatorics: given a search and the two provider abstractions, find
 * flight + accommodation combinations that fit the budget, or the closest
 * available option if nothing does.
 */
export async function findBestCombinations(
  query: SearchQuery,
  flightProvider: FlightProvider,
  accommodationProvider: AccommodationProvider,
  options: CombinatorOptions = {}
): Promise<CombinatorResult> {
  const maxFlightsToExpand = options.maxFlightsToExpand ?? DEFAULT_MAX_FLIGHTS_TO_EXPAND;
  const maxCombosReturned = options.maxCombosReturned ?? DEFAULT_MAX_COMBOS_RETURNED;
  const travelers = query.travelers ?? 1;
  const nights = computeNights(query.departDate, query.returnDate);

  const flights = await flightProvider.search({
    origin: query.origin,
    destination: query.destination,
    departDate: query.departDate,
    returnDate: query.returnDate,
    travelers,
  });

  if (flights.length === 0) {
    return { status: "noFlights" };
  }

  const cheapestFlights = [...flights].sort((a, b) => a.price - b.price).slice(0, maxFlightsToExpand);

  const accommodationOffers = await accommodationProvider.search({
    destination: query.destination,
    checkIn: query.departDate,
    checkOut: query.returnDate,
    travelers,
  });

  if (accommodationOffers.length === 0) {
    return { status: "noAccommodation" };
  }

  const allFitting: ComboResult[] = [];
  const nearestMissCandidates: ComboResult[] = [];

  for (const flight of cheapestFlights) {
    const { fitting, cheapestOverall } = buildCombosForFlight(
      flight,
      accommodationOffers,
      query.totalBudget,
      nights
    );
    allFitting.push(...fitting);
    if (cheapestOverall) {
      nearestMissCandidates.push(cheapestOverall);
    }
  }

  if (allFitting.length > 0) {
    const sorted = sortCombos(allFitting, query.sortBy ?? "cheapest");
    return { status: "fits", combos: sorted.slice(0, maxCombosReturned) };
  }

  const nearestMiss = pickNearestMiss(nearestMissCandidates);
  if (!nearestMiss) {
    // Shouldn't happen given accommodationOffers is non-empty, but keep the
    // discriminated union exhaustive rather than throwing.
    return { status: "noAccommodation" };
  }

  return { status: "nearestMiss", combo: nearestMiss.combo, overage: nearestMiss.overage };
}
