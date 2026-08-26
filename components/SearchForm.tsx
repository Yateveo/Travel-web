"use client";

import { useState, type FormEvent } from "react";
import type { SortStrategy } from "@/types/domain";

export type SearchFormValues = {
  origin: string;
  destination: string;
  departDate: string;
  returnDate: string;
  totalBudget: string; // kept as string from the input; the API coerces it
  sortBy: SortStrategy;
};

const inputClasses =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
const labelClasses = "mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export function SearchForm({
  onSearch,
  isLoading,
}: {
  onSearch: (values: SearchFormValues) => void;
  isLoading: boolean;
}) {
  const [values, setValues] = useState<SearchFormValues>({
    origin: "",
    destination: "",
    departDate: "",
    returnDate: "",
    totalBudget: "",
    sortBy: "cheapest",
  });

  function update<K extends keyof SearchFormValues>(key: K, value: SearchFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(values);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className={labelClasses} htmlFor="origin">
          From
        </label>
        <input
          id="origin"
          className={inputClasses}
          placeholder="e.g. Prague (PRG)"
          value={values.origin}
          onChange={(e) => update("origin", e.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClasses} htmlFor="destination">
          To
        </label>
        <input
          id="destination"
          className={inputClasses}
          placeholder="e.g. Norway"
          value={values.destination}
          onChange={(e) => update("destination", e.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClasses} htmlFor="departDate">
          Depart
        </label>
        <input
          id="departDate"
          type="date"
          className={inputClasses}
          value={values.departDate}
          onChange={(e) => update("departDate", e.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClasses} htmlFor="returnDate">
          Return
        </label>
        <input
          id="returnDate"
          type="date"
          className={inputClasses}
          value={values.returnDate}
          onChange={(e) => update("returnDate", e.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClasses} htmlFor="totalBudget">
          Total budget (EUR)
        </label>
        <input
          id="totalBudget"
          type="number"
          min={1}
          step="1"
          className={inputClasses}
          placeholder="500"
          value={values.totalBudget}
          onChange={(e) => update("totalBudget", e.target.value)}
          required
        />
      </div>

      <div>
        <label className={labelClasses} htmlFor="sortBy">
          Sort by
        </label>
        <select
          id="sortBy"
          className={inputClasses}
          value={values.sortBy}
          onChange={(e) => update("sortBy", e.target.value as SortStrategy)}
        >
          <option value="cheapest">Cheapest total</option>
          <option value="bestValue">Best value</option>
        </select>
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {isLoading ? "Searching…" : "Find my trip"}
        </button>
      </div>
    </form>
  );
}
