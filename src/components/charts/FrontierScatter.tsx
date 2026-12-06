"use client";

import { CartesianGrid, Legend, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ReferenceLine, LabelList } from "recharts";

export type FrontierSeries = { name: string; color: string; points: { x: number; y: number; label: string }[] };

export default function FrontierScatter({
  series,
  xLabel,
  yLabel,
  xDomain,
  yDomain,
  refX,
  refXLabel,
  height = 340,
  decimals = 3,
}: {
  series: FrontierSeries[];
  xLabel: string;
  yLabel: string;
  xDomain: [number, number];
  yDomain: [number, number];
  refX?: number;
  refXLabel?: string;
  height?: number;
  decimals?: number;
}) {
  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 14, right: 24, bottom: 28, left: 10 }}>
          <CartesianGrid stroke="#E9EDF2" />
          <XAxis
            type="number"
            dataKey="x"
            domain={xDomain}
            tickLine={false}
            axisLine={{ stroke: "#C9D2DE" }}
            tickFormatter={(v: number) => v.toFixed(2)}
            label={{ value: xLabel, position: "insideBottom", offset: -18, fill: "#3B4A60", fontSize: 13 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            domain={yDomain}
            tickLine={false}
            axisLine={false}
            width={62}
            tickFormatter={(v: number) => v.toFixed(2)}
            label={{ value: yLabel, angle: -90, position: "insideLeft", offset: 4, fill: "#3B4A60", fontSize: 13, style: { textAnchor: "middle" } }}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            formatter={(v) => (typeof v === "number" ? v.toFixed(decimals) : String(v))}
            contentStyle={{ borderRadius: 8, borderColor: "#DDE3EB", fontSize: 13 }}
          />
          <Legend itemSorter={null} verticalAlign="top" align="left" height={30} wrapperStyle={{ fontSize: 13, paddingBottom: 6 }} />
          {refX !== undefined && (
            <ReferenceLine x={refX} stroke="#566378" strokeDasharray="5 4" label={{ value: refXLabel, position: "insideTopLeft", fill: "#3B4A60", fontSize: 12 }} />
          )}
          {series.map((s) => (
            <Scatter
              key={s.name}
              name={s.name}
              data={s.points}
              fill={s.color}
              line={{ stroke: s.color, strokeWidth: 2 }}
              lineType="joint"
              isAnimationActive={false}
            >
              <LabelList dataKey="label" position="right" offset={8} style={{ fontSize: 12, fill: "#26364D" }} />
            </Scatter>
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
