import { KiwiFlightProvider } from "./kiwi";
import { MockFlightProvider } from "./mock";
import type { FlightProvider } from "./types";

export type { FlightOffer, FlightProvider, FlightSearchParams } from "./types";
export { MOCK_NO_RESULTS_DESTINATION } from "./mock";

/**
 * The single swap point between mock and real flight data. Everything else
 * in the app (the API route, `lib/combinator.ts`) must import this factory —
 * never `./mock` or `./kiwi` directly — so going live later is a one-file
 * change.
 *
 * `USE_MOCK_PROVIDERS` defaults to true (mock) whenever it isn't explicitly
 * set to `"false"`, so `npm run dev` works out of the box with no `.env.local`.
 */
export function getFlightProvider(): FlightProvider {
  const useMock = process.env.USE_MOCK_PROVIDERS !== "false";

  if (useMock) {
    return new MockFlightProvider();
  }

  const apiKey = process.env.KIWI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "USE_MOCK_PROVIDERS is false but KIWI_API_KEY is not set. Set KIWI_API_KEY or switch USE_MOCK_PROVIDERS back to true."
    );
  }
  return new KiwiFlightProvider(apiKey);
}
