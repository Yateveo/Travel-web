import type { AccommodationOffer, AccommodationProvider, AccommodationSearchParams } from "./types";

/**
 * Real Booking.com Affiliate Partner Program (Demand API) integration —
 * NOT YET IMPLEMENTED.
 *
 * This stub only exists so the `AccommodationProvider` interface has a
 * second, real-world implementation to type-check against. Wire this up once
 * the Affiliate Partner Program application is approved (see CONTEXT.md).
 * Expected work: authenticate with `BOOKING_API_KEY`, call the Demand API for
 * the destination/dates, and map its response shape onto `AccommodationOffer`.
 */
export class BookingAccommodationProvider implements AccommodationProvider {
  constructor(private readonly apiKey: string) {}

  async search(params: AccommodationSearchParams): Promise<AccommodationOffer[]> {
    void params; // signature kept in sync with AccommodationProvider until this is implemented
    throw new Error(
      "BookingAccommodationProvider.search() is not implemented yet — set USE_MOCK_PROVIDERS=true to use mock data."
    );
  }
}
