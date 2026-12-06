import clsx from "clsx";

export type BarRow = {
  label: string;
  value: number | null;
  color: string;
  sub?: string;
  highlight?: boolean;
  display?: string;
};

// Simple horizontal bar list rendered as HTML (crisp, responsive, accessible, no JavaScript).
export default function BarList({
  rows,
  min = 0,
  max,
  decimals = 3,
  unit = "",
  refValue,
  refLabel,
  ariaLabel,
}: {
  rows: BarRow[];
  min?: number;
  max?: number;
  decimals?: number;
  unit?: string;
  refValue?: number;
  refLabel?: string;
  ariaLabel: string;
}) {
  const vals = rows.map((r) => r.value ?? 0);
  const hi = max ?? Math.max(...vals, refValue ?? 0) * 1.08;
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - min) / (hi - min)) * 100))}%`;
  return (
    <div role="table" aria-label={ariaLabel} className="barlist w-full">
      {refValue !== undefined && (
        <div className="barlist-row barlist-ref mb-1 text-xs text-ink-500" aria-hidden>
          <span className="bl-pad" />
          <span className="relative h-4">
            <span className="absolute -translate-x-1/2 whitespace-nowrap font-medium" style={{ left: pos(refValue) }}>
              {refLabel}
            </span>
          </span>
          <span className="bl-pad" />
        </div>
      )}
      <div className="grid gap-2.5">
        {rows.map((r) => (
          <div
            role="row"
            key={r.label}
            className="barlist-row"
          >
            <span role="cell" className={clsx("bl-label text-sm leading-tight", r.highlight ? "font-semibold text-ink" : "text-ink-600")}>
              {r.label}
              {r.sub && <span className="block text-xs font-normal text-ink-500">{r.sub}</span>}
            </span>
            <span role="cell" className="bl-bar relative h-6 rounded bg-paper">
              {r.value !== null && (
                <span
                  className="absolute inset-y-0 left-0 rounded"
                  style={{ width: pos(r.value), background: r.color, opacity: r.highlight ? 1 : 0.85 }}
                />
              )}
              {refValue !== undefined && (
                <span
                  aria-hidden
                  className="absolute -top-1 -bottom-1 border-l-2 border-dashed border-ink-500"
                  style={{ left: pos(refValue) }}
                />
              )}
            </span>
            <span role="cell" className={clsx("bl-value num text-right text-sm", r.highlight ? "font-bold text-ink" : "text-ink-600")}>
              {r.display ?? (r.value === null ? "–" : `${r.value.toFixed(decimals)}${unit}`)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
