import type { FlightOffer, FlightProvider, FlightSearchParams } from "./types";

/**
 * Real Kiwi Tequila API integration — NOT YET IMPLEMENTED.
 *
 * This stub only exists so the `FlightProvider` interface has a second,
 * real-world implementation to type-check against. Wire this up once
 * production API access is approved (sandbox access is available immediately,
 * see CONTEXT.md). Expected work: authenticate with `KIWI_API_KEY`, call the
 * Tequila search endpoint, and map its response shape onto `FlightOffer`.
 */
export class KiwiFlightProvider implements FlightProvider {
  constructor(private readonly apiKey: string) {}

  async search(params: FlightSearchParams): Promise<FlightOffer[]> {
    void params; // signature kept in sync with FlightProvider until this is implemented
    throw new Error(
      "KiwiFlightProvider.search() is not implemented yet — set USE_MOCK_PROVIDERS=true to use mock data."
    );
  }
}
