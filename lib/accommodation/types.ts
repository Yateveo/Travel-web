export type AccommodationOffer = {
  id: string;
  name: string;
  pricePerNight: number; // nightly rate, in `currency` — total stay cost is derived by the caller
  currency: string; // e.g. "EUR"
  rating: number; // 0-10, Booking.com-style guest rating
  reviewCount?: number;
  starCategory?: number; // 1-5 official hotel stars, distinct from guest rating
  location: string; // neighborhood/city text
  deepLink?: string; // affiliate booking link, once available
};

export type AccommodationSearchParams = {
  destination: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  travelers: number;
};

/**
 * Contract every accommodation data source must satisfy. Deliberately returns
 * nightly rates only (no pre-computed stay total) so mock and real providers
 * stay symmetric — `lib/combinator.ts` is the single place that multiplies by
 * the number of nights.
 */
export interface AccommodationProvider {
  search(params: AccommodationSearchParams): Promise<AccommodationOffer[]>;
}
