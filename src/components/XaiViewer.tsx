"use client";

import { useState } from "react";
import clsx from "clsx";

const models = [
  { id: "reference", label: "Non-private reference" },
  { id: "dpsgd", label: "DP-SGD (ε = 8)" },
  { id: "caredp", label: "CARE-DP (ε = 8)" },
];

// Perceptually uniform "inferno" scale, dark = low attention, bright = high attention.
const INFERNO = "linear-gradient(90deg,#000004,#420a68,#932667,#dd513a,#fca50a,#fcffa4)";

export default function XaiViewer() {
  const [ex, setEx] = useState(2);
  const [show, setShow] = useState(true);
  const [opacity, setOpacity] = useState(75);

  return (
    <div className="overflow-hidden rounded-xl border border-[#1D2733] bg-[#0B1017] text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1D2733] px-5 py-3">
        <p className="text-sm font-semibold text-white">Where each model looks (Grad-CAM)</p>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4 accent-[#fca50a]" />
            Heatmap
          </label>
          <label className={clsx("inline-flex items-center gap-2 text-sm text-slate-300", !show && "opacity-40")}>
            Opacity
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={opacity}
              disabled={!show}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-24 accent-[#fca50a]"
              aria-label="Heatmap opacity"
            />
            <span className="num w-9 text-right text-xs">{opacity}%</span>
          </label>
          <div className="inline-flex rounded-lg bg-white/5 p-1" role="group" aria-label="Choose example">
            {[1, 2].map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={ex === k}
                onClick={() => setEx(k)}
                className={clsx("rounded-md px-3 py-1 text-sm", ex === k ? "bg-white text-ink" : "text-slate-300 hover:text-white")}
              >
                Test image {k}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-3">
        {models.map((m) => (
          <figure key={m.id}>
            <div className="relative aspect-square overflow-hidden rounded-lg bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/xai/ex${ex}-xray.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/images/xai/ex${ex}-${m.id}-heat.png`}
                alt={`Grad-CAM attention of the ${m.label} model on test image ${ex}`}
                className="absolute inset-0 h-full w-full object-cover transition-opacity"
                style={{ opacity: show ? opacity / 100 : 0 }}
              />
            </div>
            <figcaption className="mt-2 text-center text-sm font-medium text-slate-200">{m.label}</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#1D2733] px-5 py-3 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2">
          low
          <span className="h-2.5 w-28 rounded" style={{ background: INFERNO }} aria-hidden />
          high attention
        </span>
        <span className="max-w-3xl">
          Grad-CAM heatmaps from our experiments. Brighter areas are where the model looks most. The X-rays are test images from
          NIH ChestX-ray14.
        </span>
      </div>
    </div>
  );
}
