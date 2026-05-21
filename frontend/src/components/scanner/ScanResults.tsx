import type { FoodScanResult } from "../../types";

interface ScanResultsProps {
  result: FoodScanResult;
  message: string;
  onScanAgain: () => void;
}

export function ScanResults({ result, message, onScanAgain }: ScanResultsProps) {
  const macros = [
    { label: "Calories", value: `${result.calories} kcal` },
    { label: "Protein", value: `${result.protein}g` },
    { label: "Carbs", value: `${result.carbs}g` },
    { label: "Fat", value: `${result.fat}g` },
    { label: "Fiber", value: `${result.fiber}g` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{result.foodName}</h2>
          <p className="mt-1 text-sm text-ink-muted">{result.description}</p>
          <p className="mt-1 text-xs text-ink-muted">
            Serving: {result.servingSize}
          </p>
        </div>
        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border border-surface-border bg-surface-muted text-center">
          <span className="text-lg font-bold leading-none">
            {result.healthScore}
          </span>
          <span className="text-[10px] text-ink-muted">/10</span>
        </div>
      </div>

      {result.mode === "demo" && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Demo mode — estimates based on your fitness goal. Add{" "}
          <code className="rounded bg-amber-100 px-1">OPENAI_API_KEY</code> to
          the backend for real photo analysis.
        </p>
      )}

      {result.mode === "ai" && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {message}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {macros.map((m) => (
          <div
            key={m.label}
            className="rounded-lg border border-surface-border bg-surface-muted/50 px-3 py-2 text-center"
          >
            <p className="text-xs text-ink-muted">{m.label}</p>
            <p className="text-sm font-semibold">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-surface-border bg-white px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Recommendation
        </p>
        <p className="mt-1 text-sm">{result.recommendation}</p>
      </div>

      {result.warnings.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Health notes
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-900">
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      <button type="button" onClick={onScanAgain} className="btn-secondary w-full">
        Scan another meal
      </button>
    </div>
  );
}
