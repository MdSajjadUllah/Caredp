"use client";

import { niceTicks } from "@/lib/ticks";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList } from "recharts";

export type BarSeries = { key: string; name: string; color: string };

// Category labels wrap onto two lines so long method names never collide on small screens.
function WrapTick({ x, y, payload }: { x?: number; y?: number; payload?: { value: string | number } }) {
  const words = String(payload?.value ?? "").split(" ");
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last + " " + w).length <= 12) lines[lines.length - 1] = last + " " + w;
    else lines.push(w);
  }
  return (
    <g transform={`translate(${x ?? 0},${y ?? 0})`}>
      <text textAnchor="middle" fontSize={12} fill="#566378">
        {lines.slice(0, 3).map((l, i) => (
          <tspan key={i} x={0} dy={i === 0 ? 13 : 14}>
            {l}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export default function GroupedBarChart({
  data,
  xKey,
  bars,
  yDomain,
  decimals = 3,
  height = 300,
  yLabel,
  showValues = false,
  horizontal = false,
  categoryWidth = 150,
  yUnit = "",
}: {
  data: Record<string, number | string | null>[];
  xKey: string;
  bars: BarSeries[];
  yDomain?: [number, number];
  decimals?: number;
  height?: number;
  yLabel?: string;
  showValues?: boolean;
  horizontal?: boolean;
  categoryWidth?: number;
  yUnit?: string;
}) {
  const yt = yDomain ? niceTicks(yDomain[0], yDomain[1], 5) : null;
  const tick = (v: number) => `${Number(v).toFixed(yt ? yt.dp : decimals > 2 ? 2 : decimals)}${yUnit}`;
  const fmt = (v: unknown) => (typeof v === "number" ? `${v.toFixed(decimals)}${yUnit}` : String(v ?? ""));
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        {horizontal ? (
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: showValues ? 48 : 16, bottom: 4, left: 4 }} barCategoryGap="22%">
            <CartesianGrid stroke="#E9EDF2" horizontal={false} />
            <XAxis type="number" domain={yDomain ?? [0, "auto"]} ticks={yt?.ticks} tickLine={false} axisLine={false} tickFormatter={tick} />
            <YAxis type="category" dataKey={xKey} width={categoryWidth} tickLine={false} axisLine={{ stroke: "#C9D2DE" }} interval={0} />
            <Tooltip formatter={fmt} contentStyle={{ borderRadius: 8, borderColor: "#DDE3EB", fontSize: 13 }} cursor={{ fill: "#F1F4F8" }} />
            {bars.length > 1 && <Legend itemSorter={null} verticalAlign="top" align="left" height={30} wrapperStyle={{ fontSize: 13, paddingBottom: 6 }} />}
            {bars.map((b) => (
              <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={[0, 3, 3, 0]} isAnimationActive={false}>
                {showValues && <LabelList dataKey={b.key} position="right" formatter={fmt} style={{ fontSize: 12, fill: "#26364D" }} />}
              </Bar>
            ))}
          </BarChart>
        ) : (
          <BarChart data={data} margin={{ top: showValues ? 22 : 8, right: 12, bottom: 4, left: yLabel ? 10 : 0 }} barCategoryGap="20%">
            <CartesianGrid stroke="#E9EDF2" vertical={false} />
            <XAxis dataKey={xKey} tickLine={false} axisLine={{ stroke: "#C9D2DE" }} interval={0} height={46} tick={<WrapTick />} />
            <YAxis
              domain={yDomain ?? [0, "auto"]}
              ticks={yt?.ticks}
              tickLine={false}
              axisLine={false}
              width={yLabel ? 62 : 48}
              tickFormatter={tick}
              label={yLabel ? { value: yLabel, angle: -90, position: "insideLeft", offset: 4, fill: "#3B4A60", fontSize: 13, style: { textAnchor: "middle" } } : undefined}
            />
            <Tooltip formatter={fmt} contentStyle={{ borderRadius: 8, borderColor: "#DDE3EB", fontSize: 13 }} cursor={{ fill: "#F1F4F8" }} />
            {bars.length > 1 && <Legend itemSorter={null} verticalAlign="top" align="left" height={30} wrapperStyle={{ fontSize: 13, paddingBottom: 6 }} />}
            {bars.map((b) => (
              <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={[3, 3, 0, 0]} isAnimationActive={false}>
                {showValues && <LabelList dataKey={b.key} position="top" formatter={fmt} style={{ fontSize: 12, fill: "#26364D" }} />}
              </Bar>
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
