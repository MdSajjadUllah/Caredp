import clsx from "clsx";
import { niceTicks } from "@/lib/ticks";
import { signed } from "@/lib/format";

// Forest plot (effect with 95% CI) drawn in HTML so text stays at reading size at any width.
export type ForestRow = { label: string; effect: number; lo: number; hi: number; strong?: boolean; color?: string; note?: string };

export default function Forest({
  rows,
  min,
  max,
  decimals = 3,
  ariaLabel,
  leftLabel,
  rightLabel,
}: {
  rows: ForestRow[];
  min: number;
  max: number;
  decimals?: number;
  zeroLabel?: string;
  ariaLabel: string;
  leftLabel?: string;
  rightLabel?: string;
}) {
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const p = (v: number) => clamp(((v - min) / (max - min)) * 100);
  const { ticks, dp } = niceTicks(min, max, 4);
  return (
    <div role="table" aria-label={`${ariaLabel}. Points are mean effects, lines are 95% confidence intervals; the dashed line is no effect.`} className="barlist w-full">
      {(leftLabel || rightLabel) && (
        <div className="barlist-row barlist-ref mb-1 px-2 text-xs text-ink-500" aria-hidden>
          <span className="bl-pad" />
          <span className="flex justify-between">
            <span>{leftLabel && `← ${leftLabel}`}</span>
            <span>{rightLabel && `${rightLabel} →`}</span>
          </span>
          <span className="bl-pad" />
        </div>
      )}
      <div className="grid gap-1">
        {rows.map((r, i) => {
          const col = r.color ?? (r.strong ? "#0F1B2D" : "#7A8699");
          return (
            <div role="row" key={r.label} className={clsx("barlist-row rounded-md px-2 py-1.5", i % 2 === 0 && "bg-paper")}>
              <span role="cell" className={clsx("bl-label text-sm leading-tight", r.strong ? "font-semibold text-ink" : "text-ink-600")}>
                {r.label}
              </span>
              <span role="cell" className="bl-bar relative h-6" aria-label={`95% CI ${signed(r.lo, decimals)} to ${signed(r.hi, decimals)}`}>
                <span aria-hidden className="absolute -bottom-1.5 -top-1.5 border-l border-dashed border-ink-400" style={{ left: `${p(0)}%` }} />
                <span
                  aria-hidden
                  className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full"
                  style={{ left: `${p(r.lo)}%`, width: `${Math.max(0.5, p(r.hi) - p(r.lo))}%`, background: col }}
                />
                <span
                  aria-hidden
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                  style={{ left: `${p(r.effect)}%`, borderColor: col, background: r.strong ? col : "#FFFFFF" }}
                />
              </span>
              <span role="cell" className={clsx("bl-value num text-right text-sm", r.strong ? "font-bold text-ink" : "text-ink-600")}>
                {signed(r.effect, decimals)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="barlist-row barlist-ref mt-1.5 px-2 text-[11px] text-ink-500" aria-hidden>
        <span className="bl-pad" />
        <span className="relative h-4">
          {ticks.map((t) => (
            <span key={t} className="num absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${p(t)}%` }}>
              {t === 0 ? "0" : signed(t, dp)}
            </span>
          ))}
        </span>
        <span className="bl-pad" />
      </div>
    </div>
  );
}
