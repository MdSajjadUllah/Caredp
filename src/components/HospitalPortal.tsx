"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  LayoutDashboard,
  Database,
  SlidersHorizontal,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Check,
  Circle,
  Building2,
  Server,
  Printer,
  Download,
  ArrowRight,
  Lock,
  ShieldCheck,
  Scale,
  Gauge,
} from "lucide-react";
import LineSeriesChart from "@/components/charts/LineSeriesChart";

type Row = {
  round: number;
  uplink: number | null;
  public_auroc: number | null;
  auroc: number | null;
  w_M: number | null;
  w_F: number | null;
  gap: number | null;
  threshold: number | null;
  acting: boolean;
};
type Budget = { hospital: number; standard: (number | null)[]; protected: (number | null)[] };
type Hospital = { id: number; images: number; patients: number; female_pct: number | null; mean_age: number | null; sigma: number; steps: number };

const ROUNDS = 25;
const MB = 1.68;
const MB_FULL = 33.6;

const stepsDef = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "data", label: "1. Prepare data", icon: Database },
  { id: "settings", label: "2. Check settings", icon: SlidersHorizontal },
  { id: "train", label: "3. Train", icon: Play },
  { id: "report", label: "4. Report", icon: FileText },
] as const;
type StepId = (typeof stepsDef)[number]["id"];

const fmt = (v: number | null | undefined, d = 2) => (v === null || v === undefined ? "–" : v.toFixed(d));

export default function HospitalPortal({
  rows,
  budget,
  hospitals,
}: {
  rows: Row[];
  budget: Budget[];
  hospitals: Hospital[];
}) {
  const [hIdx, setHIdx] = useState(3);
  const [step, setStep] = useState<StepId>("dashboard");
  const [dataOk, setDataOk] = useState(false);
  const [settingsOk, setSettingsOk] = useState(false);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (round >= ROUNDS) setPlaying(false);
      else setRound(round + 1);
    }, 700);
    return () => clearTimeout(t);
  }, [playing, round]);

  const h = hospitals[hIdx];
  const b = budget[hIdx];
  const eps = round > 0 ? b.standard[round - 1] ?? 0 : 0;
  const done = round >= ROUNDS;
  const row = round > 0 ? rows[round - 1] : null;
  const lastTest = [...rows.slice(0, round)].reverse().find((r) => r.auroc !== null);
  const smallest = Math.min(...hospitals.map((x) => x.patients));

  const status = (id: StepId) =>
    id === "data" ? dataOk : id === "settings" ? settingsOk : id === "train" ? done : id === "report" ? done : false;

  const trainStatus = round === 0 ? "Not started" : done ? "Finished" : `Round ${round} of ${ROUNDS}`;

  const startOrPause = () => {
    if (!playing && done) setRound(0);
    setPlaying((p) => !p);
  };

  // Training log, newest first (derived from the current round).
  const log: { r: number; text: string }[] = [];
  for (let r = round; r >= Math.max(1, round - 6); r--) {
    log.push({
      r,
      text: `Trained on your ${h.patients.toLocaleString("en-US")} patients, added noise, sent ${MB.toFixed(2)} MB. Privacy used: ε ${fmt(b.standard[r - 1])} of 8.`,
    });
  }

  const epsChart = Array.from({ length: ROUNDS }, (_, i) => ({
    round: i + 1,
    "Privacy used": i < round ? b.standard[i] : null,
  }));
  const sentChart = Array.from({ length: ROUNDS }, (_, i) => ({
    round: i + 1,
    "CARE-DP": i < round ? Number(((i + 1) * MB).toFixed(2)) : null,
    "DP-SGD would send": i < round ? Number(((i + 1) * MB_FULL).toFixed(1)) : null,
  }));
  const fairState = !row || row.w_F === null ? "Starting" : row.acting ? "Rebalancing" : "Balanced";

  return (
    <div className="card overflow-hidden">
      {/* Top bar */}
      <div className="flex flex-col gap-3 border-b border-line bg-ink px-5 py-3 text-white sm:flex-row sm:items-center sm:justify-between print:hidden">
        <p className="flex items-center gap-2 font-semibold">
          <Building2 size={18} aria-hidden /> CARE-DP Hospital Portal
        </p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-white/70">Your hospital</span>
            <select
              value={hIdx}
              onChange={(e) => {
                setHIdx(Number(e.target.value));
                setStep("dashboard");
                setDataOk(false);
                setSettingsOk(false);
                setPlaying(false);
                setRound(0);
              }}
              className="rounded-md border border-white/20 bg-white/10 px-2 py-1 text-white"
              aria-label="Choose hospital"
            >
              {hospitals.map((x, i) => (
                <option key={x.id} value={i} className="text-ink">
                  Hospital {x.id}
                </option>
              ))}
            </select>
          </label>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs">
            <span className="h-2 w-2 rounded-full bg-[#3DD68C]" aria-hidden /> Connected to a network of 8 hospitals (you + 7 others)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[220px_minmax(0,1fr)]">
        {/* Sidebar */}
        <nav aria-label="Portal steps" className="border-b border-line bg-paper p-3 md:border-b-0 md:border-r print:hidden">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {stepsDef.map((s) => {
              const Icon = s.icon;
              const ok = status(s.id);
              return (
                <li key={s.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setStep(s.id)}
                    aria-current={step === s.id ? "step" : undefined}
                    className={clsx(
                      "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium",
                      step === s.id ? "bg-white text-brand shadow-card" : "text-ink-600 hover:bg-white/70",
                    )}
                  >
                    <Icon size={16} aria-hidden />
                    <span className="flex-1">{s.label}</span>
                    {s.id !== "dashboard" && (ok ? <Check size={15} className="text-ok" aria-label="done" /> : null)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Panel */}
        <div className="min-w-0 p-5 sm:p-6">
          {step === "dashboard" && (
            <div className="grid gap-6">
              <div>
                <h2 className="text-xl font-bold">Welcome, admin of Hospital {h.id}</h2>
                <p className="mt-1 text-sm text-ink-600">
                  You manage only Hospital {h.id}. It is one of 8 hospitals that train one shared chest X-ray model together. You see
                  your own hospital&apos;s data here; you never see the other hospitals&apos; data, and they never see yours. Your
                  X-rays never leave this computer.
                </p>
                <p className="mt-2 rounded-md bg-paper px-3 py-2 text-xs text-ink-500">
                  Demo tip: use &quot;Your hospital&quot; at the top to see the portal as the admin of another hospital. In a real
                  system each admin can open only their own hospital.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Patients", h.patients.toLocaleString("en-US")],
                  ["X-rays", h.images.toLocaleString("en-US")],
                  ["Training", trainStatus],
                  ["Privacy used", round > 0 ? `ε ${fmt(eps)} of 8` : "ε 0 of 8"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-line p-4">
                    <p className="text-sm text-ink-500">{k}</p>
                    <p className="num mt-1 text-lg font-semibold text-ink">{v}</p>
                  </div>
                ))}
              </div>
              <div>
                <p className="font-semibold text-ink">What to do</p>
                <ol className="mt-3 grid gap-2">
                  {[
                    { id: "data" as StepId, t: "Prepare data", d: "Check that the X-rays are ready. Nothing is uploaded." },
                    { id: "settings" as StepId, t: "Check settings", d: "See the privacy, fairness and upload rules agreed by the network." },
                    { id: "train" as StepId, t: "Train", d: "Join the 25 training rounds with the other hospitals." },
                    { id: "report" as StepId, t: "Report", d: "See how much data was sent, how much privacy was used, the fairness result and the model accuracy." },
                  ].map((t, i) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setStep(t.id)}
                        className="flex w-full items-start gap-3 rounded-lg border border-line p-3 text-left hover:border-ink-400"
                      >
                        {status(t.id) ? (
                          <Check size={18} className="mt-0.5 shrink-0 text-ok" aria-label="done" />
                        ) : (
                          <Circle size={18} className="mt-0.5 shrink-0 text-ink-400" aria-label="to do" />
                        )}
                        <span>
                          <span className="block text-sm font-semibold text-ink">
                            {i + 1}. {t.t}
                          </span>
                          <span className="block text-sm text-ink-600">{t.d}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {step === "data" && (
            <div className="grid gap-5">
              <div>
                <h2 className="text-xl font-bold">1. Prepare data</h2>
                <p className="mt-1 text-sm text-ink-600">
                  Your X-rays and their reports are already in your hospital&apos;s X-ray archive (PACS). The portal checks them on this
                  computer. Nothing is uploaded at this step.
                </p>
                <p className="mt-1 text-xs text-ink-500">In this demo, the X-rays of Hospital {h.id} are NIH ChestX-ray14 images given to this hospital.</p>
              </div>
              <ul className="grid gap-2">
                {[
                  `Found ${h.images.toLocaleString("en-US")} chest X-rays from ${h.patients.toLocaleString("en-US")} patients`,
                  "Every X-ray has disease labels (14 findings)",
                  "All X-rays of one patient are grouped by an anonymous code, so each patient is protected as one person",
                  "X-rays resized to 224 × 224 pixels",
                  `Patients: ${h.female_pct?.toFixed(0)}% women, average age ${h.mean_age?.toFixed(0)}`,
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 rounded-lg border border-line p-3 text-sm text-ink">
                    <Check size={17} className="mt-0.5 shrink-0 text-ok" aria-hidden />
                    {t}
                  </li>
                ))}
              </ul>
              <div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setDataOk(true);
                    setStep("settings");
                  }}
                >
                  {dataOk ? "Data confirmed" : "Confirm data is ready"} <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            </div>
          )}

          {step === "settings" && (
            <div className="grid gap-5">
              <div>
                <h2 className="text-xl font-bold">2. Check settings</h2>
                <p className="mt-1 text-sm text-ink-600">
                  These rules are agreed by the whole network, so every hospital trains the same way. They cannot be changed here.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Lock, c: "text-brand", t: "Privacy limit: ε = 8", d: "No patient's privacy loss can go above 8 during the whole training." },
                  { icon: ShieldCheck, c: "text-privacy", t: "A · Extra protection: on", d: "About 20% of patients are high-risk (easiest to identify). They get 2.25× more noise." },
                  { icon: Scale, c: "text-fairness", t: "B · Fairness check: women and men", d: "If the model starts to work worse for one group, training is rebalanced." },
                  { icon: Gauge, c: "text-efficiency", t: "C · Compression: on", d: `Your hospital sends ${MB.toFixed(2)} MB per round instead of ${MB_FULL.toFixed(1)} MB.` },
                ].map((s) => (
                  <div key={s.t} className="rounded-lg border border-line p-4">
                    <p className={clsx("flex items-center gap-2 font-semibold", s.c)}>
                      <s.icon size={17} aria-hidden /> <span className="text-ink">{s.t}</span>
                    </p>
                    <p className="mt-1.5 text-sm text-ink-600">{s.d}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg bg-paper p-4 text-sm text-ink-600">
                <p>
                  <strong className="text-ink">Your noise level: σ = {h.sigma.toFixed(2)}.</strong>{" "}
                  {h.patients === smallest
                    ? "Your hospital is the smallest in the network, so it needs more noise to give each patient the same protection."
                    : "Smaller hospitals need more noise to give each patient the same protection; the portal sets this for you."}
                </p>
                <p className="mt-1">Training: 25 rounds. Each round your computer trains on your patients and sends one small update.</p>
              </div>
              <div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setSettingsOk(true);
                    setStep("train");
                  }}
                >
                  {settingsOk ? "Settings accepted" : "Accept settings"} <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            </div>
          )}

          {step === "train" && (
            <div className="grid gap-5">
              <div>
                <h2 className="text-xl font-bold">3. Train</h2>
                <p className="mt-1 text-sm text-ink-600">All 8 hospitals train together. Press start to replay the recorded training run.</p>
              </div>
              {!(dataOk && settingsOk) ? (
                <div className="rounded-lg border border-line p-4 text-sm text-ink-600">
                  Finish{" "}
                  {!dataOk && (
                    <button type="button" className="font-semibold text-brand underline" onClick={() => setStep("data")}>
                      Prepare data
                    </button>
                  )}
                  {!dataOk && !settingsOk && " and "}
                  {!settingsOk && (
                    <button type="button" className="font-semibold text-brand underline" onClick={() => setStep("settings")}>
                      Check settings
                    </button>
                  )}{" "}
                  first.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className="btn-primary" onClick={startOrPause} aria-label={playing ? "Pause training" : "Start training"}>
                      {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
                      {playing ? "Pause" : done ? "Run again" : round > 0 ? "Continue" : "Start training"}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary px-3"
                      onClick={() => {
                        setPlaying(false);
                        setRound(0);
                      }}
                      aria-label="Reset training"
                    >
                      <RotateCcw size={16} aria-hidden />
                    </button>
                    <div className="min-w-[200px] flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-ink">{trainStatus}</span>
                        <span className="num text-ink-500">
                          {round}/{ROUNDS}
                        </span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-paper" role="progressbar" aria-valuemin={0} aria-valuemax={ROUNDS} aria-valuenow={round} aria-label="Training progress">
                        <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${(round / ROUNDS) * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-lg border border-line p-4">
                      <p className="text-sm text-ink-500">Sent by your hospital</p>
                      <p className="num mt-1 text-lg font-semibold text-efficiency">{(round * MB).toFixed(1)} MB</p>
                      <p className="text-xs text-ink-500">DP-SGD would have sent {(round * MB_FULL).toFixed(0)} MB</p>
                    </div>
                    <div className="rounded-lg border border-line p-4">
                      <p className="text-sm text-ink-500">Privacy used</p>
                      <p className="num mt-1 text-lg font-semibold text-privacy">ε {fmt(eps)} of 8</p>
                      <div className="mt-2 h-1.5 rounded-full bg-paper">
                        <div className="h-1.5 rounded-full bg-privacy" style={{ width: `${(eps / 8) * 100}%` }} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-line p-4">
                      <p className="text-sm text-ink-500">Fairness check (women and men)</p>
                      <p className="num mt-1 text-lg font-semibold text-fairness">{fairState}</p>
                      <p className="text-xs text-ink-500">checked by the server every round</p>
                    </div>
                    <div className="rounded-lg border border-line p-4">
                      <p className="text-sm text-ink-500">Model accuracy (AUROC)</p>
                      <p className="num mt-1 text-lg font-semibold text-ink">{lastTest ? lastTest.auroc?.toFixed(3) : "–"}</p>
                      <p className="text-xs text-ink-500">{lastTest ? `test X-rays, round ${lastTest.round}` : "tested every 5 rounds"}</p>
                    </div>
                  </div>

                  {/* Network */}
                  <div className="rounded-lg border border-line p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Server size={16} className="text-brand" aria-hidden /> The network, round {round || "–"}
                    </p>
                    <p className="mt-1 text-xs text-ink-500">
                      All 8 hospitals train at the same time. You only see whether each one has sent its update, never its data.
                    </p>
                    <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
                      {hospitals.map((x, i) => (
                        <div
                          key={x.id}
                          className={clsx(
                            "rounded-md border px-2 py-2 text-center text-xs",
                            i === hIdx ? "border-brand bg-brand-light text-brand" : "border-line text-ink-600",
                          )}
                        >
                          <span className="block font-semibold">{i === hIdx ? "You" : `H${x.id}`}</span>
                          <span className="block">{round > 0 ? "sent" : "waiting"}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-ink-600">
                      {row
                        ? `Server combined ${round > 0 ? 8 : 0} updates. Fairness check: ${row.w_F === null ? "starting up" : row.acting ? "rebalancing women and men" : "balanced, no change needed"}.`
                        : "Waiting for the first round."}
                    </p>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-lg border border-line p-4">
                      <p className="text-sm font-semibold text-ink">Privacy used by your hospital</p>
                      <LineSeriesChart
                        data={epsChart}
                        xKey="round"
                        xLabel="round"
                        yDomain={[0, 9]}
                        decimals={2}
                        refY={8}
                        refLabel="limit ε = 8"
                        series={[{ key: "Privacy used", name: "Privacy used (ε)", color: "#0072B2" }]}
                        height={220}
                      />
                    </div>
                    <div className="rounded-lg border border-line p-4">
                      <p className="text-sm font-semibold text-ink">Data sent by your hospital (MB)</p>
                      <LineSeriesChart
                        data={sentChart}
                        xKey="round"
                        xLabel="round"
                        yDomain={[0, 850]}
                        decimals={0}
                        series={[
                          { key: "DP-SGD would send", name: "DP-SGD would send", color: "#94A3B8", dashed: true, dot: false },
                          { key: "CARE-DP", name: "CARE-DP sends", color: "#1B4F8A" },
                        ]}
                        height={220}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-line">
                    <p className="border-b border-line px-4 py-2 text-sm font-semibold text-ink">Training log</p>
                    {log.length === 0 ? (
                      <p className="px-4 py-3 text-sm text-ink-500">Nothing yet. Press start.</p>
                    ) : (
                      <ul className="divide-y divide-line-soft" aria-live="polite">
                        {log.map((l, i) => (
                          <li key={`${l.r}-${i}`} className="flex gap-3 px-4 py-2 text-sm">
                            <span className="num w-16 shrink-0 text-ink-500">Round {l.r}</span>
                            <span className="text-ink-600">{l.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {done && (
                    <div>
                      <button type="button" className="btn-primary" onClick={() => setStep("report")}>
                        See the report <ArrowRight size={16} aria-hidden />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {step === "report" && (
            <div className="grid gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">4. Report · Hospital {h.id}</h2>
                  <p className="mt-1 text-sm text-ink-600">Summary of your hospital&apos;s part in the training run.</p>
                </div>
                {done && (
                  <div className="flex gap-2 print:hidden">
                    <button type="button" className="btn-secondary" onClick={() => window.print()}>
                      <Printer size={16} aria-hidden /> Print report
                    </button>
                    <button type="button" className="btn-secondary cursor-not-allowed opacity-60" disabled title="Not available in this demo">
                      <Download size={16} aria-hidden /> Download model
                    </button>
                  </div>
                )}
              </div>
              {!done ? (
                <div className="rounded-lg border border-line p-4 text-sm text-ink-600">
                  The report is ready after all 25 rounds.{" "}
                  <button type="button" className="font-semibold text-brand underline" onClick={() => setStep("train")}>
                    Go to training
                  </button>
                </div>
              ) : (
                <>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["Training", `Finished: ${ROUNDS} rounds with 8 hospitals`],
                      ["Patient X-rays shared", "None. Only noisy model updates left this hospital."],
                      ["Data sent", `${(ROUNDS * MB).toFixed(0)} MB in total (DP-SGD would send ${(ROUNDS * MB_FULL).toFixed(0)} MB)`],
                      ["Privacy used", `ε ${fmt(b.standard[ROUNDS - 1])} of 8 for every patient`],
                      ["Extra protection", "About 20% high-risk patients got 2.25× more noise"],
                      ["Fairness", `Gap between women and men at the end: ${fmt(rows[ROUNDS - 1].gap, 3)}, inside the normal noise range`],
                      ["Model accuracy", `AUROC ${fmt(rows[ROUNDS - 1].auroc, 3)} on 6,000 test X-rays (0.5 = guessing, 1 = perfect)`],
                      ["What you get", "The same final model as the other 7 hospitals, trained on all 8 hospitals' patients"],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-lg border border-line p-4">
                        <dt className="text-sm text-ink-500">{k}</dt>
                        <dd className="mt-1 font-medium text-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="text-xs text-ink-500">Values from the recorded run (NIH, seed 1337). Research prototype, not for diagnosis.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
