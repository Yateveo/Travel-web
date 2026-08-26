import { formatCurrency, formatDuration } from "@/lib/format";
import type { ComboResult } from "@/types/domain";

export function ResultCard({ combo }: { combo: ComboResult }) {
  const { flight, accommodation, nights, accommodationTotalCost, totalCost, budgetRemaining } = combo;

  return (
    <article className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {formatCurrency(totalCost, flight.currency)} total
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {formatCurrency(budgetRemaining, flight.currency)} left in your budget
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-md bg-zinc-50 p-3 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Flight
          </p>
          <p className="mt-1 font-medium text-zinc-900 dark:text-zinc-50">
            {formatCurrency(flight.price, flight.currency)}
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {flight.airlines.join(" + ")} · {flight.stops === 0 ? "Direct" : `${flight.stops} stop(s)`} ·{" "}
            {formatDuration(flight.durationMinutes)}
          </p>
        </div>

        <div className="rounded-md bg-zinc-50 p-3 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Stay ({nights} night{nights === 1 ? "" : "s"})
          </p>
          <p className="mt-1 font-medium text-zinc-900 dark:text-zinc-50">
            {formatCurrency(accommodationTotalCost, accommodation.currency)}
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {accommodation.name} · {accommodation.rating.toFixed(1)}/10 · {accommodation.location}
          </p>
        </div>
      </div>
    </article>
  );
}
