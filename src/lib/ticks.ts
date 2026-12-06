// "Nice" axis ticks (steps of 1, 2, 2.5 or 5 × 10^k) and the decimals needed to print them.
export function niceTicks(min: number, max: number, target = 5): { ticks: number[]; dp: number } {
  const span = Math.abs(max - min) || 1;
  const raw = span / Math.max(1, target);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const mult = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10;
  const step = mult * mag;
  const dp = Math.max(0, -Math.floor(Math.log10(step) + 1e-9) + (mult === 2.5 ? 1 : 0));
  const first = Math.ceil(min / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = first; v <= max + step * 1e-6; v += step) ticks.push(Number(v.toFixed(dp + 2)));
  return { ticks, dp };
}
