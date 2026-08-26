import { formatCurrency } from "@/lib/format";
import type { ComboResult } from "@/types/domain";
import { ResultCard } from "./ResultCard";

export function NearestMissBanner({ combo, overage }: { combo: ComboResult; overage: number }) {
  return (
    <div className="grid gap-4">
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
        Nothing fits your budget exactly. The closest option costs{" "}
        <strong>{formatCurrency(combo.totalCost, combo.flight.currency)}</strong> —{" "}
        <strong>{formatCurrency(overage, combo.flight.currency)}</strong> over your budget.
      </div>
      <ResultCard combo={combo} />
    </div>
  );
}
