import { z } from "zod";

/**
 * Validates the search form / `POST /api/search` request body. Kept in one
 * place so the API route and (if reused) the client form share the same rules.
 */
export const searchQuerySchema = z
  .object({
    origin: z.string().trim().min(2, "Enter an origin airport or city").max(100),
    destination: z.string().trim().min(2, "Enter a destination").max(100),
    departDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid depart date"),
    returnDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid return date"),
    travelers: z.coerce.number().int().min(1).max(9).optional().default(1),
    totalBudget: z.coerce.number().positive("Budget must be greater than 0"),
    currency: z.string().trim().length(3).optional().default("EUR"),
    sortBy: z.enum(["cheapest", "bestValue"]).optional().default("cheapest"),
  })
  .refine((data) => Date.parse(data.returnDate) > Date.parse(data.departDate), {
    message: "Return date must be after depart date",
    path: ["returnDate"],
  });

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
