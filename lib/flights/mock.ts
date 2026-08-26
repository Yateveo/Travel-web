import type { FlightOffer, FlightProvider, FlightSearchParams } from "./types";

/**
 * Destination code that always yields zero results, so the `noFlights` /
 * `noAccommodation` branches of the combinator can be exercised deliberately
 * during manual testing (see README "Testing the mock data" section).
 */
export const MOCK_NO_RESULTS_DESTINATION = "NOWHERE";

// A fixed, hand-authored template of itineraries spanning a realistic price
// range and mix of directness / carrier count, so sorting and the top-N
// expansion logic in `lib/combinator.ts` have real variety to work with.
// Prices are round-trip totals in EUR.
const FLIGHT_TEMPLATES: Array<{
  price: number;
  airlines: string[];
  stops: number;
  durationMinutes: number;
}> = [
  { price: 42, airlines: ["Ryanair"], stops: 0, durationMinutes: 125 },
  { price: 58, airlines: ["Wizz Air"], stops: 0, durationMinutes: 140 },
  { price: 67, airlines: ["EasyJet"], stops: 0, durationMinutes: 130 },
  { price: 79, airlines: ["Ryanair", "Wizz Air"], stops: 1, durationMinutes: 310 },
  { price: 89, airlines: ["Vueling"], stops: 0, durationMinutes: 150 },
  { price: 95, airlines: ["Eurowings"], stops: 0, durationMinutes: 145 },
  { price: 112, airlines: ["Norwegian"], stops: 0, durationMinutes: 160 },
  { price: 124, airlines: ["Lufthansa", "SAS"], stops: 1, durationMinutes: 380 },
  { price: 138, airlines: ["Air France"], stops: 0, durationMinutes: 155 },
  { price: 156, airlines: ["KLM", "Finnair"], stops: 1, durationMinutes: 420 },
  { price: 175, airlines: ["Austrian Airlines"], stops: 0, durationMinutes: 165 },
  { price: 198, airlines: ["British Airways"], stops: 0, durationMinutes: 170 },
  { price: 224, airlines: ["Turkish Airlines", "Pegasus"], stops: 1, durationMinutes: 460 },
  { price: 267, airlines: ["Swiss"], stops: 0, durationMinutes: 175 },
  { price: 312, airlines: ["Lufthansa"], stops: 0, durationMinutes: 180 },
  { price: 356, airlines: ["Emirates", "flydubai"], stops: 1, durationMinutes: 540 },
  { price: 418, airlines: ["Air France", "KLM"], stops: 2, durationMinutes: 610 },
];

/** Small deterministic hash so the same route/date always yields the same mock set. */
function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export class MockFlightProvider implements FlightProvider {
  async search(params: FlightSearchParams): Promise<FlightOffer[]> {
    if (params.destination.trim().toUpperCase() === MOCK_NO_RESULTS_DESTINATION) {
      return [];
    }

    const seed = hashString(
      `${params.origin}-${params.destination}-${params.departDate}-${params.returnDate}`
    );

    return FLIGHT_TEMPLATES.map((template, index) => {
      // Small deterministic jitter (+/- ~6%) per route so different searches
      // don't all look identical, while staying stable for a given search.
      const jitter = 1 + (((seed + index * 17) % 13) - 6) / 100;
      const price = Math.round(template.price * jitter * 100) / 100;

      return {
        id: `mock-flight-${index}-${seed}`,
        price,
        currency: "EUR",
        origin: params.origin.toUpperCase(),
        destination: params.destination.toUpperCase(),
        departureDate: params.departDate,
        returnDate: params.returnDate,
        airlines: template.airlines,
        stops: template.stops,
        durationMinutes: template.durationMinutes,
      } satisfies FlightOffer;
    }).sort((a, b) => a.price - b.price);
  }
}
