export type FlightOffer = {
  id: string;
  price: number; // total round-trip price, in `currency`
  currency: string; // e.g. "EUR"
  origin: string; // IATA code
  destination: string; // IATA code
  departureDate: string; // ISO datetime
  returnDate: string; // ISO datetime
  airlines: string[]; // one entry per carrier; >1 means a virtual-interline itinerary
  stops: number;
  durationMinutes: number;
  deepLink?: string; // affiliate booking link, once available
};

export type FlightSearchParams = {
  origin: string;
  destination: string;
  departDate: string; // ISO date
  returnDate: string; // ISO date
  travelers: number;
};

/**
 * Contract every flight data source must satisfy. `app/api/search/route.ts` and
 * `lib/combinator.ts` depend only on this interface (via `lib/flights/index.ts`'s
 * factory) — never on a concrete `MockFlightProvider` or `KiwiFlightProvider`
 * directly. That's what makes swapping mock data for the real Kiwi Tequila API
 * later a contained, one-file change.
 */
export interface FlightProvider {
  search(params: FlightSearchParams): Promise<FlightOffer[]>;
}
