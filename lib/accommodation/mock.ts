import { MOCK_NO_RESULTS_DESTINATION } from "@/lib/flights/mock";
import type { AccommodationOffer, AccommodationProvider, AccommodationSearchParams } from "./types";

// A fixed, hand-authored set of stays spanning hostel to upscale pricing,
// with a deliberate mix of high-rating/low-price and high-price/mediocre-rating
// entries so "bestValue" sorting actually has something to distinguish.
const ACCOMMODATION_TEMPLATES: Array<{
  name: string;
  pricePerNight: number;
  rating: number;
  reviewCount: number;
  starCategory: number;
  location: string;
}> = [
  { name: "Backpackers Central Hostel", pricePerNight: 16, rating: 8.1, reviewCount: 1204, starCategory: 1, location: "Old Town" },
  { name: "Budget Inn Express", pricePerNight: 22, rating: 6.8, reviewCount: 340, starCategory: 2, location: "Near Airport" },
  { name: "Cozy Studio Apartments", pricePerNight: 29, rating: 8.6, reviewCount: 512, starCategory: 2, location: "City Center" },
  { name: "Traveler's Rest Guesthouse", pricePerNight: 34, rating: 7.9, reviewCount: 268, starCategory: 2, location: "Riverside" },
  { name: "Central Comfort Hotel", pricePerNight: 45, rating: 8.3, reviewCount: 890, starCategory: 3, location: "City Center" },
  { name: "Harbor View Rooms", pricePerNight: 52, rating: 7.4, reviewCount: 156, starCategory: 3, location: "Harbor District" },
  { name: "Modern Loft Suites", pricePerNight: 61, rating: 8.9, reviewCount: 723, starCategory: 3, location: "Arts Quarter" },
  { name: "Grand Plaza Hotel", pricePerNight: 78, rating: 7.2, reviewCount: 2103, starCategory: 4, location: "City Center" },
  { name: "Boutique Garden Hotel", pricePerNight: 89, rating: 9.1, reviewCount: 445, starCategory: 4, location: "Old Town" },
  { name: "Skyline Business Hotel", pricePerNight: 104, rating: 7.8, reviewCount: 987, starCategory: 4, location: "Financial District" },
  { name: "Riverside Design Hotel", pricePerNight: 118, rating: 8.8, reviewCount: 601, starCategory: 4, location: "Riverside" },
  { name: "The Grand Metropolitan", pricePerNight: 156, rating: 8.4, reviewCount: 1532, starCategory: 5, location: "City Center" },
  { name: "Palace Residences", pricePerNight: 189, rating: 9.0, reviewCount: 388, starCategory: 5, location: "Old Town" },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export class MockAccommodationProvider implements AccommodationProvider {
  async search(params: AccommodationSearchParams): Promise<AccommodationOffer[]> {
    if (params.destination.trim().toUpperCase() === MOCK_NO_RESULTS_DESTINATION) {
      return [];
    }

    const seed = hashString(`${params.destination}-${params.checkIn}-${params.checkOut}`);

    return ACCOMMODATION_TEMPLATES.map((template, index) => {
      const jitter = 1 + (((seed + index * 11) % 9) - 4) / 100;
      const pricePerNight = Math.round(template.pricePerNight * jitter * 100) / 100;

      return {
        id: `mock-stay-${index}-${seed}`,
        name: template.name,
        pricePerNight,
        currency: "EUR",
        rating: template.rating,
        reviewCount: template.reviewCount,
        starCategory: template.starCategory,
        location: template.location,
      } satisfies AccommodationOffer;
    }).sort((a, b) => a.pricePerNight - b.pricePerNight);
  }
}
