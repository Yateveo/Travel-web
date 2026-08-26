import type { ComboResult } from "@/types/domain";
import { ResultCard } from "./ResultCard";

export function ResultsList({ combos }: { combos: ComboResult[] }) {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {combos.length} combination{combos.length === 1 ? "" : "s"} fit your budget
      </p>
      {combos.map((combo) => (
        <ResultCard key={`${combo.flight.id}-${combo.accommodation.id}`} combo={combo} />
      ))}
    </div>
  );
}
