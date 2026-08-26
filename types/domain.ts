import type { FlightOffer } from "@/lib/flights/types";
import type { AccommodationOffer } from "@/lib/accommodation/types";

export type SortStrategy = "cheapest" | "bestValue";

export type SearchQuery = {
  origin: string;
  destination: string;
  departDate: string; // ISO date, e.g. "2026-09-10"
  returnDate: string; // ISO date
  travelers?: number; // default 1
  totalBudget: number; // in `currency`
  currency?: string; // default "EUR"
  sortBy?: SortStrategy; // default "cheapest"
};

export type ComboResult = {
  flight: FlightOffer;
  accommodation: AccommodationOffer;
  nights: number;
  accommodationTotalCost: number; // accommodation.pricePerNight * nights
  totalCost: number; // flight.price + accommodationTotalCost
  budgetRemaining: number; // totalBudget - totalCost (negative for a nearest-miss combo)
};

export type CombinatorResult =
  | { status: "fits"; combos: ComboResult[] }
  | { status: "nearestMiss"; combo: ComboResult; overage: number }
  | { status: "noFlights" }
  | { status: "noAccommodation" };
