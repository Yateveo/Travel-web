import { BookingAccommodationProvider } from "./booking";
import { MockAccommodationProvider } from "./mock";
import type { AccommodationProvider } from "./types";

export type {
  AccommodationOffer,
  AccommodationProvider,
  AccommodationSearchParams,
} from "./types";

/**
 * The single swap point between mock and real accommodation data. Everything
 * else in the app must import this factory — never `./mock` or `./booking`
 * directly — so going live later is a one-file change.
 *
 * `USE_MOCK_PROVIDERS` defaults to true (mock) whenever it isn't explicitly
 * set to `"false"`, so `npm run dev` works out of the box with no `.env.local`.
 */
export function getAccommodationProvider(): AccommodationProvider {
  const useMock = process.env.USE_MOCK_PROVIDERS !== "false";

  if (useMock) {
    return new MockAccommodationProvider();
  }

  const apiKey = process.env.BOOKING_API_KEY;
  if (!apiKey) {
    throw new Error(
      "USE_MOCK_PROVIDERS is false but BOOKING_API_KEY is not set. Set BOOKING_API_KEY or switch USE_MOCK_PROVIDERS back to true."
    );
  }
  return new BookingAccommodationProvider(apiKey);
}
