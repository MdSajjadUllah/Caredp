export const fmt = (v: number | null | undefined, d = 3) =>
  v === null || v === undefined || Number.isNaN(v) ? "–" : v.toFixed(d);

export const int = (v: number) => v.toLocaleString("en-US");

export const pct = (v: number, d = 1) => `${v.toFixed(d)}%`;

export const signed = (v: number, d = 3) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d);
