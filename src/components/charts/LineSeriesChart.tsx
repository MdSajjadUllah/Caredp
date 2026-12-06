"use client";

import { niceTicks } from "@/lib/ticks";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type Series = { key: string; name: string; color: string; dashed?: boolean; width?: number; dot?: boolean };

export default function LineSeriesChart({
  data,
  xKey,
  series,
  yDomain,
  decimals = 3,
  xLabel,
  yLabel,
  refY,
  refLabel,
  height = 300,
  xUnit = "",
  yUnit = "",
  xTicks,
}: {
  data: Record<string, number | string | null>[];
  xKey: string;
  series: Series[];
  yDomain?: [number, number];
  decimals?: number;
  xLabel?: string;
  yLabel?: string;
  refY?: number;
  refLabel?: string;
  height?: number;
  xUnit?: string;
  yUnit?: string;
  xTicks?: (number | string)[];
}) {
  // Long numeric x axes (e.g. 25 rounds): label the first point and every 5th one.
  const xs = data.map((d) => d[xKey]);
  const autoTicks =
    !xTicks && xs.length > 12 && xs.every((v) => typeof v === "number")
      ? (xs as number[]).filter((v, i) => v % 5 === 0 || (i === 0 && 5 - (v % 5) >= 3))
      : undefined;
  const ticks = xTicks ?? autoTicks;
  const yt = yDomain ? niceTicks(yDomain[0], yDomain[1], 5) : null;
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 18, bottom: xLabel ? 26 : 6, left: yLabel ? 10 : 0 }}>
          <CartesianGrid stroke="#E9EDF2" vertical={false} />
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={{ stroke: "#C9D2DE" }}
            ticks={ticks}
            interval={ticks ? 0 : "preserveStartEnd"}
            minTickGap={4}
            label={xLabel ? { value: xLabel, position: "insideBottom", offset: -16, fill: "#3B4A60", fontSize: 13 } : undefined}
            tickFormatter={(v) => `${v}${xUnit}`}
          />
          <YAxis
            domain={yDomain ?? ["auto", "auto"]}
            ticks={yt?.ticks}
            tickLine={false}
            axisLine={false}
            width={yLabel ? 62 : 48}
            tickFormatter={(v: number) => `${Number(v).toFixed(yt ? yt.dp : Math.min(decimals, 3))}${yUnit}`}
            label={yLabel ? { value: yLabel, angle: -90, position: "insideLeft", offset: 4, fill: "#3B4A60", fontSize: 13, style: { textAnchor: "middle" } } : undefined}
          />
          <Tooltip
            formatter={(v) => (typeof v === "number" ? `${v.toFixed(decimals)}${yUnit}` : String(v))}
            labelFormatter={(l) => `${xLabel ?? xKey}: ${l}${xUnit}`}
            contentStyle={{ borderRadius: 8, borderColor: "#DDE3EB", fontSize: 13 }}
          />
          <Legend itemSorter={null} verticalAlign="top" align="left" height={30} wrapperStyle={{ fontSize: 13, paddingBottom: 6 }} iconType="plainline" />
          {refY !== undefined && (
            <ReferenceLine
              y={refY}
              stroke="#566378"
              strokeDasharray="5 4"
              label={{ value: refLabel, position: "insideTopLeft", fill: "#3B4A60", fontSize: 12 }}
            />
          )}
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={s.width ?? 2.5}
              strokeDasharray={s.dashed ? "6 4" : undefined}
              dot={s.dot === false ? false : { r: 3.5, strokeWidth: 0, fill: s.color }}
              activeDot={{ r: 5 }}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
