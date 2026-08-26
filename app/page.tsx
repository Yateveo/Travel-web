"use client";

import { useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Spinner } from "@/components/ui/Spinner";
import { NearestMissBanner } from "@/components/NearestMissBanner";
import { ResultsList } from "@/components/ResultsList";
import { SearchForm, type SearchFormValues } from "@/components/SearchForm";
import type { CombinatorResult } from "@/types/domain";

export default function Home() {
  const [result, setResult] = useState<CombinatorResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSearch(values: SearchFormValues) {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Search failed. Please try again.");
        return;
      }

      setResult(data as CombinatorResult);
    } catch {
      setError("Could not reach the search service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Travel Budget Finder</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Tell us where, when, and your budget — we&apos;ll combine flights and stays that fit.
        </p>
      </header>

      <SearchForm onSearch={handleSearch} isLoading={isLoading} />

      {isLoading && <Spinner />}
      {error && <ErrorMessage message={error} />}

      {result?.status === "fits" && <ResultsList combos={result.combos} />}
      {result?.status === "nearestMiss" && <NearestMissBanner combo={result.combo} overage={result.overage} />}
      {result?.status === "noFlights" && (
        <ErrorMessage message="No flights found for this route and dates. Try different dates or a nearby airport." />
      )}
      {result?.status === "noAccommodation" && (
        <ErrorMessage message="Flights were found, but no accommodation is available for this destination and dates." />
      )}
    </div>
  );
}
