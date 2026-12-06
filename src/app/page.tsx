import Link from "next/link";
import { ArrowRight, Check, X, Minus, ShieldCheck, Scale, Gauge, Lock, Download, ChevronDown, Building2 } from "lucide-react";
import clsx from "clsx";
import MethodDiagram from "@/components/MethodDiagram";
import { Stat } from "@/components/ui";
import { armBy, expData, chexpert, xaiBy } from "@/lib/data";
import { int } from "@/lib/format";
import { site } from "@/lib/site";

const steps = [
  ["topic", "Topic"],
  ["gap", "Research gap"],
  ["contributions", "Contributions"],
  ["method", "Methodology"],
  ["results", "Results"],
  ["conclusion", "Conclusion"],
] as const;

function StoryHeader({ n, id, title, lead }: { n: number; id: string; title: string; lead?: string }) {
  return (
    <div id={id} className="scroll-mt-32">
      <p className="flex items-center gap-2 text-sm font-semibold text-brand">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs text-white">{n}</span>
        {steps[n - 1][1]}
      </p>
      <h2 className="mt-3 text-2xl font-bold sm:text-[28px]">{title}</h2>
      {lead && <p className="lead mt-3 max-w-3xl">{lead}</p>}
    </div>
  );
}

// ---------- Research gap ----------
// Part 1 (method gap): what each existing method was designed to do.
type Mk = "yes" | "no" | "part";
const gapRows: { name: string; ref: string; idea: string; v: Mk[] }[] = [
  { name: "FedAvg", ref: "McMahan et al., 2017", idea: "Hospitals share model updates instead of images (no privacy noise)", v: ["no", "no", "part"] },
  { name: "DP-SGD", ref: "Abadi et al., 2016", idea: "Adds the same noise for every patient", v: ["no", "no", "no"] },
  { name: "SDP rule", ref: "Zheng et al.", idea: "Different privacy levels for different patients", v: ["part", "no", "no"] },
  { name: "DP-SGD-F", ref: "Xu et al., 2021", idea: "Private training that also balances groups", v: ["no", "yes", "no"] },
  { name: "PDP-SGD", ref: "Zhou et al., 2021", idea: "Uses public data to reduce the noise", v: ["no", "no", "no"] },
  { name: "DP-SGD + Top-k", ref: "Stich et al., 2018", idea: "Sends only the largest values to save data", v: ["no", "no", "yes"] },
];
const gapCols = [
  { t: "Privacy", s: "extra protection for high-risk patients", n: 1, c: "bg-privacy" },
  { t: "Fairness", s: "equal for women and men", n: 2, c: "bg-fairness-base" },
  { t: "Efficiency", s: "small uploads", n: 3, c: "bg-efficiency-base" },
];
// Part 2 (study gap): what is usually not checked.
const studyGap = [
  {
    n: 4,
    t: "Interaction study",
    usual: "Each paper improves one goal and does not test how it affects the others.",
  },
  {
    n: 5,
    t: "Optimal trade-off",
    usual: "Usually only two goals are compared, for example privacy against accuracy.",
  },
  {
    n: 6,
    t: "Explainability (XAI)",
    usual: "Private models are rarely checked to see if they still look at the right part of the X-ray.",
  },
  {
    n: 7,
    t: "Validation",
    usual: "Methods are usually tested on one dataset, often not medical.",
  },
];

function Mark({ v }: { v: Mk }) {
  if (v === "yes")
    return (
      <span className="inline-flex items-center gap-1 font-medium text-ok">
        <Check size={16} aria-hidden /> Yes
      </span>
    );
  if (v === "part")
    return (
      <span className="inline-flex items-center gap-1 text-warn">
        <Minus size={15} aria-hidden /> Partly*
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-ink-400">
      <X size={15} aria-hidden /> No
    </span>
  );
}

// ---------- Results: comparison with existing methods ----------
const existing = [
  { tag: "B1_dpsgd_uniform", name: "DP-SGD", note: "standard private training" },
  { tag: "B1e4_dpsgd_eps4", name: "DP-SGD, stricter", note: "ε = 4 for every patient" },
  { tag: "B2_sdp_rule", name: "SDP rule", note: "Zheng et al." },
  { tag: "B12_dpsgdf", name: "DP-SGD-F", note: "fairness-aware DP-SGD" },
  { tag: "B11_pdp_sgd", name: "PDP-SGD", note: "projected DP-SGD" },
  { tag: "B9_dp_topk_ef", name: "DP-SGD + Top-k", note: "compressed uploads" },
];
const ours = [
  { tag: "F001_guided", name: "CARE-DP, compression only", note: "part C switched on" },
  { tag: "F111_caredp", name: "CARE-DP, full", note: "parts A, B and C" },
];

// The five main metrics, in table order. "Best" marks the best value in each column;
// values equal within measurement noise (tol) are all marked.
type CmpRow = { tag: string; name: string; note: string; mine: boolean; up: number; eps: number; atk: number; gap: number; chance: number; auroc: number };

function buildRows(): CmpRow[] {
  return [...existing.map((r) => ({ ...r, mine: false })), ...ours.map((r) => ({ ...r, mine: true }))].map((r) => {
    const a = armBy(r.tag);
    return {
      ...r,
      up: a.uplink_MB_per_client_round,
      eps: a.real_eps_exposed_mean ?? 99,
      atk: a.upload_mia_auc_vulnerable ?? 1,
      gap: a.eo_std_diff ?? 1,
      chance: a.eo_std_null_mean ?? 0,
      auroc: a.auroc,
    };
  });
}

function bestOf(vals: number[], lowIsBetter: boolean, tol: number) {
  const b = lowIsBetter ? Math.min(...vals) : Math.max(...vals);
  return (v: number) => Math.abs(v - b) <= tol;
}

function Cell({ best, mine, children }: { best: boolean; mine: boolean; children: React.ReactNode }) {
  return (
    <td className={clsx("num px-4 py-3 text-right", best ? "bg-ok-light font-semibold text-ok" : mine ? "font-semibold text-ink" : "text-ink-600")}>
      {best && <span className="sr-only">Best: </span>}
      {children}
    </td>
  );
}

function CompareTable() {
  const rows = buildRows();
  const bUp = bestOf(rows.map((r) => r.up), true, 0.01);
  const bEps = bestOf(rows.map((r) => r.eps), true, 0.05);
  const bAtk = bestOf(rows.map((r) => r.atk), true, 0.003);
  const bGap = bestOf(rows.map((r) => r.gap), true, 0.0005);
  const bAcc = bestOf(rows.map((r) => r.auroc), false, 0.003);
  const head = (t: string, s: string, c: string) => (
    <th scope="col" className="px-4 py-3 text-right font-semibold">
      <span className="flex items-center justify-end gap-1.5">
        <span className={clsx("h-2 w-2 shrink-0 rounded-full", c)} aria-hidden />
        {t}
      </span>
      <span className="block text-xs font-normal text-ink-500">{s}</span>
    </th>
  );
  const group = (label: string, mine: boolean) => (
    <tr className="border-t border-line bg-paper/70">
      <td colSpan={6} className={clsx("px-4 py-2 text-xs font-semibold uppercase tracking-wide", mine ? "text-brand" : "text-ink-500")}>
        {label}
      </td>
    </tr>
  );
  const render = (r: CmpRow) => (
    <tr key={r.tag} className={clsx("border-t border-line", r.mine && "bg-brand-light/50")}>
      <th scope="row" className={clsx("px-4 py-3 text-left font-normal", r.mine && "border-l-4 border-l-brand")}>
        <span className={clsx("block text-ink", r.mine && "font-semibold")}>{r.name}</span>
        <span className="block text-xs text-ink-500">{r.note}</span>
      </th>
      <Cell best={bUp(r.up)} mine={r.mine}>{r.up.toFixed(2)}</Cell>
      <Cell best={bEps(r.eps)} mine={r.mine}>{r.eps.toFixed(2)}</Cell>
      <Cell best={bAtk(r.atk)} mine={r.mine}>{r.atk.toFixed(3)}</Cell>
      <Cell best={bGap(r.gap)} mine={r.mine}>
        {r.gap.toFixed(3)}
        {r.gap > r.chance && <span className="block text-[11px] font-normal text-warn">above chance</span>}
      </Cell>
      <Cell best={bAcc(r.auroc)} mine={r.mine}>
        {r.auroc.toFixed(3)}
      </Cell>
    </tr>
  );
  return (
    <div className="card relative mt-4 overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="bg-paper text-ink-700">
          <tr className="text-xs uppercase tracking-wide">
            <td />
            <th scope="colgroup" colSpan={4} className="border-b border-line px-4 pb-1 pt-3 text-center font-semibold text-brand">
              What CARE-DP improves
            </th>
            <th scope="col" className="border-b border-line px-4 pb-1 pt-3 text-right font-semibold text-ink-500">What it must keep</th>
          </tr>
          <tr className="align-bottom">
            <th scope="col" className="px-4 py-3 text-left font-semibold">Method</th>
            {head("Upload", "MB per round, lower is better", "bg-efficiency-base")}
            {head("Privacy loss", "high-risk patients, ε, lower is safer", "bg-privacy")}
            {head("Attack success", "0.5 = guessing, lower is safer", "bg-privacy")}
            {head("Fairness gap", "women vs men, lower is fairer", "bg-fairness-base")}
            {head("Accuracy (AUROC)", "0.5 = guessing, 1 = perfect", "bg-ink-400")}
          </tr>
        </thead>
        <tbody>
          {group("Existing methods", false)}
          {rows.filter((r) => !r.mine).map(render)}
          {group("Our method: CARE-DP", true)}
          {rows.filter((r) => r.mine).map(render)}
        </tbody>
      </table>
    </div>
  );
}

const faqs: [string, string][] = [
  ["Are patient X-rays shared?", "No. X-rays never leave the hospital. Only a small, noisy model update is sent. The noise is added to this update, not to the images."],
  [
    "What does ε (epsilon) mean?",
    "ε measures how much the trained model can reveal about any one patient. Lower is safer. Every patient is guaranteed ε = 8 or lower; with CARE-DP the high-risk patients end up at about 3.9.",
  ],
  ["Who are the “high-risk” patients?", "The roughly 20% of patients whose X-rays change the model the most. Their data is the easiest for an attacker to detect, so CARE-DP gives them more noise."],
  [
    "Why 8 hospitals and not 2 or 3?",
    "Eight is a realistic size for a regional hospital network, and it gives a real mix: 338 to 1,736 patients per hospital and 14% to 81% women. Small hospitals need more noise and mixed patient groups make fairness harder, which is the case worth testing. With 2 or 3 large hospitals, training would be close to one central dataset and these problems would hardly show. The number of hospitals is a setting in the code.",
  ],
  ["Can this be used for diagnosis?", "No. It is a research prototype that shows how the method behaves."],
];

export default function Home() {
  const dp = armBy("B1_dpsgd_uniform");
  const care = armBy("F111_caredp");
  const guided = armBy("F001_guided");
  const fed = armBy("B0_fedavg_nodp");
  const cx = (t: string) => chexpert.arms.find((a) => a.tag === t)!;
  const hospitals = expData.hospitals;

  const contributions = [
    {
      t: "Privacy: extra protection for high-risk patients",
      tone: "border-l-privacy",
      d: "Finds the patients who are easiest to identify and hides them with more noise (Part A).",
      r: `Their privacy loss falls from ε ${dp.real_eps_exposed_mean?.toFixed(2)} to ${care.real_eps_exposed_mean?.toFixed(2)}.`,
    },
    {
      t: "Fairness: equal for women and men",
      tone: "border-l-fairness",
      d: "Checks the gap between women and men every round and balances training, without extra privacy cost (Part B).",
      r: "Women and men get almost the same accuracy (difference 0.001). The gap stays below chance level.",
    },
    {
      t: "Efficiency: sends little data",
      tone: "border-l-efficiency",
      d: "Sends only the most useful 20% of the model, as small 8-bit numbers (Part C).",
      r: "95% less upload. At the same size it is more accurate than Top-k in all 5 runs.",
    },
    {
      t: "Interaction study",
      tone: "border-l-ink-400",
      d: "Tests all 8 on/off combinations of the three parts to see if they get in each other's way.",
      r: "No significant interaction: the parts add up without hurting each other.",
    },
    {
      t: "Optimal trade-off",
      tone: "border-l-ink-400",
      d: "Compares five goals together and shows which setting to choose for each priority.",
      r: `Compression only: same accuracy as DP-SGD (${guided.auroc.toFixed(3)} vs ${dp.auroc.toFixed(3)}) with 95% less upload. Full: half the privacy loss of high-risk patients for about one point of accuracy.`,
    },
    {
      t: "Explainability (XAI)",
      tone: "border-l-explain",
      d: "Uses heatmaps (Grad-CAM, SHAP) to check that the private model still looks at the right part of the X-ray.",
      r: `CARE-DP's heatmaps match the non-private model as well as DP-SGD's (${xaiBy("F111_caredp").cam.toFixed(2)} vs ${xaiBy("B1_dpsgd_uniform").cam.toFixed(2)}).`,
    },
    {
      t: "Validation",
      tone: "border-l-validation",
      d: "Repeats the main test on CheXpert, X-rays from a different hospital system.",
      r: `Same pattern: 95% less upload, and high-risk patients at ε ${cx("F111_caredp").eps_exposed?.toFixed(2)} instead of ${cx("B1_dpsgd_uniform").eps_exposed?.toFixed(2)}.`,
    },
  ];

  return (
    <>
      {/* Step bar */}
      <nav aria-label="Sections" className="sticky top-16 z-30 print:hidden border-b border-line bg-white/95 backdrop-blur">
        <ol className="container-page flex gap-1 overflow-x-auto py-2 text-sm">
          {steps.map(([id, label], i) => (
            <li key={id} className="shrink-0">
              <a href={`#${id}`} className="flex items-center gap-2 rounded-md px-3 py-1.5 text-ink-600 no-underline hover:bg-paper hover:text-ink">
                <span className="num text-xs font-semibold text-brand">{i + 1}</span>
                {label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* 1 Topic */}
      <section className="bg-brand-deep text-white">
        <div className="container-page py-14 sm:py-16">
          <div id="topic" className="scroll-mt-32">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-sky">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs text-brand">1</span>
              Topic
            </p>
            <h1 className="mt-4 max-w-4xl text-[30px] font-bold leading-[1.15] text-white sm:text-[40px]">{site.title}</h1>
            <p className="mt-5 max-w-3xl text-lg text-white/80">
              Hospitals want to train AI on chest X-rays together, but they cannot share patient images. Federated learning solves
              part of this: each hospital trains on its own X-rays and sends only a model update. Three problems remain.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { t: "Privacy risk", c: "border-t-privacy", d: "Model updates can still reveal whether a patient's X-ray was used. Some patients are much easier to detect than others." },
              { t: "Unfair results", c: "border-t-fairness", d: "Privacy noise can make the model work worse for one group of patients, for example women or men." },
              { t: "Large uploads", c: "border-t-efficiency", d: `Each hospital sends ${dp.uplink_MB_per_client_round.toFixed(1)} MB in every round, which is slow and costly for many hospitals.` },
            ].map((p) => (
              <div key={p.t} className={clsx("card border-t-4 p-5", p.c)}>
                <p className="font-semibold text-ink">{p.t}</p>
                <p className="mt-2 text-sm text-ink-600">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page grid grid-cols-[minmax(0,1fr)] gap-20 py-16">
        {/* 2 Gap */}
        <section>
          <StoryHeader
            n={2}
            id="gap"
            title="What existing work is missing"
            lead="This section shows only what is missing in existing work. There are seven gaps in two parts: Part 1 is about the method, Part 2 is about how a method is tested. Section 3 shows how each gap is filled."
          />

          {/* Part 1 */}
          <p className="mt-8 text-sm font-semibold uppercase tracking-wide text-brand">Part 1 · Method gap (gaps 1–3)</p>
          <p className="mt-1 max-w-3xl text-ink-600">
            A private hospital network needs three things from its training method. Each existing method covers at most one of
            them, and none covers all three.
          </p>
          <div className="card relative mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-paper text-ink-700">
                <tr className="align-bottom">
                  <th scope="col" className="px-4 py-3 text-left font-semibold">Existing method</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold">Main idea</th>
                  {gapCols.map((c) => (
                    <th key={c.t} scope="col" className="w-40 px-3 py-3 text-center font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={clsx("h-2 w-2 rounded-full", c.c)} aria-hidden />
                        {c.t}
                      </span>
                      <span className="block text-xs font-normal text-ink-500">{c.s}</span>
                      <span className="mt-1 inline-block rounded-full bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand">
                        Gap {c.n}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gapRows.map((r) => (
                  <tr key={r.name} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 text-left font-normal">
                      <span className="block text-ink">{r.name}</span>
                      <span className="block text-xs text-ink-500">{r.ref}</span>
                    </th>
                    <td className="px-4 py-3 text-ink-600">{r.idea}</td>
                    {r.v.map((v, i) => (
                      <td key={i} className="px-3 py-3 text-center">
                        <Mark v={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="grid gap-1 border-t border-line px-4 py-3 text-xs text-ink-500">
              <p>All methods except FedAvg already give basic privacy (every patient within ε = 8). Our privacy contribution is the extra protection for high-risk patients.</p>
              <p>* SDP rule: designed to give patients different privacy levels, but in our tests high-risk patients still ended at ε 7.75, the same as DP-SGD. FedAvg: saves data by using fewer rounds, but each upload is still full size.</p>
            </div>
          </div>

          {/* Part 2 */}
          <p className="mt-10 text-sm font-semibold uppercase tracking-wide text-brand">Part 2 · Study gap (gaps 4–7)</p>
          <p className="mt-1 max-w-3xl text-ink-600">
            When several goals are combined, four extra checks are needed. Existing work usually does not do them.
          </p>
          <div className="card relative mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-paper text-ink-700">
                <tr>
                  <th scope="col" className="w-56 px-4 py-3 text-left font-semibold">What is checked</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold">What existing work usually misses</th>
                </tr>
              </thead>
              <tbody>
                {studyGap.map((g) => (
                  <tr key={g.t} className="border-t border-line align-top">
                    <th scope="row" className="px-4 py-3 text-left">
                      <span className="block font-semibold text-ink">{g.t}</span>
                      <span className="mt-1 inline-block rounded-full bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand">
                        Gap {g.n}
                      </span>
                    </th>
                    <td className="px-4 py-3 text-ink-600">
                      <span className="inline-flex items-start gap-2">
                        <X size={15} className="mt-0.5 shrink-0 text-ink-400" aria-hidden />
                        {g.usual}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 rounded-xl border-l-4 border-brand bg-brand-light/60 p-5">
            <p className="font-semibold text-ink">The gap in one sentence</p>
            <p className="mt-1 max-w-3xl text-ink-600">
              No existing work gives privacy with extra protection for high-risk patients, fairness and efficiency in one method, and
              no existing work checks how these goals interact, what the best trade-off is, whether the model can still be explained,
              and whether the results hold on a second dataset.
            </p>
          </div>
        </section>

        {/* 3 Contributions */}
        <section>
          <StoryHeader n={3} id="contributions" title="What this thesis contributes" lead="Each contribution fills the gap with the same number. Contributions 1–3 build the method, called CARE-DP; contributions 4–7 test it." />
          <ol className="mt-6 grid gap-4 md:grid-cols-2">
            {contributions.map((c, i) => (
              <li key={c.t} className={clsx("card border-l-4 p-5", c.tone)}>
                <div className="flex items-start justify-between gap-3">
                  <p className="flex items-baseline gap-2 font-semibold text-ink">
                    <span className="num text-sm text-ink-500">{i + 1}.</span>
                    {c.t}
                  </p>
                  <span className="shrink-0 rounded-full bg-brand-light px-2 py-0.5 text-[11px] font-semibold text-brand">Fills gap {i + 1}</span>
                </div>
                <p className="mt-1.5 text-sm text-ink-600">{c.d}</p>
                <p className="mt-2 text-sm font-medium text-ink">{c.r}</p>
              </li>
            ))}
            <li className="card flex flex-col justify-center border-l-4 border-l-brand bg-brand-light/40 p-5">
              <p className="font-semibold text-ink">One privacy guarantee for everything</p>
              <p className="mt-1.5 text-sm text-ink-600">
                No part uses extra privacy budget: weights never increase a patient&apos;s influence, the server decides only from
                public data, and shrinking the update happens after the noise.
              </p>
            </li>
          </ol>
        </section>

        {/* 4 Method */}
        <section>
          <StoryHeader
            n={4}
            id="method"
            title="How CARE-DP works"
            lead="Read the diagram from top to bottom: (1) the data is split into 8 hospitals; (2) in every round each hospital learns from its own X-rays and sends a small, noisy update, and the server joins them; this repeats 25 times; (3) at the end we check the model. Parts A, B and C are what CARE-DP adds."
          />
          <div className="card mt-6 p-4 sm:p-6">
            <p className="mb-2 text-xs text-ink-500 md:hidden">Swipe sideways to see the whole diagram.</p>
            <MethodDiagram />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-500">
              <span>Every patient stays at ε = 8 or lower in every hospital.</span>
              <a href="/images/methodology-diagram.png" download className="inline-flex items-center gap-1.5">
                <Download size={15} aria-hidden /> Download diagram (PNG)
              </a>
            </div>
          </div>
          <div className="card relative mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <caption className="px-4 pb-1 pt-4 text-left">
                <span className="font-semibold text-ink">The 8 hospitals</span>
                <span className="ml-2 text-ink-500">
                  built from NIH ChestX-ray14 ({int(112120)} X-rays), split by patient. Each is different, like real hospitals.
                </span>
              </caption>
              <thead className="text-ink-500">
                <tr>
                  <th scope="col" className="px-4 py-2 text-left font-medium">Hospital</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Patients</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">X-rays</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Women</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Average age</th>
                </tr>
              </thead>
              <tbody className="num">
                {hospitals.map((h) => (
                  <tr key={h.id} className="border-t border-line">
                    <td className="px-4 py-2 font-sans">Hospital {h.id}</td>
                    <td className="px-4 py-2 text-right">{int(h.patients)}</td>
                    <td className="px-4 py-2 text-right">{int(h.images)}</td>
                    <td className="px-4 py-2 text-right">{h.female_pct?.toFixed(0)}%</td>
                    <td className="px-4 py-2 text-right">{h.mean_age?.toFixed(0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 pb-4 pt-2 text-xs text-ink-500">
              The server also has 9,000 public X-rays to choose settings. 6,000 test X-rays are used only for the final scores.
            </p>
          </div>
        </section>

        {/* 5 Results */}
        <section>
          <StoryHeader
            n={5}
            id="results"
            title="What we got"
            lead="Same data, same 8 hospitals and the same privacy limit for every method. Averages of 5 runs; SDP rule, DP-SGD-F and PDP-SGD average of 3 runs."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat tone="efficiency" value="95%" label="less data sent per hospital" detail={`${dp.uplink_MB_per_client_round.toFixed(1)} MB → ${care.uplink_MB_per_client_round.toFixed(2)} MB per round.`} icon={<Gauge size={18} aria-hidden />} />
            <Stat
              tone="privacy"
              value="2×"
              label="lower privacy loss for high-risk patients"
              detail={`ε ${dp.real_eps_exposed_mean?.toFixed(2)} with DP-SGD → ${care.real_eps_exposed_mean?.toFixed(2)}.`}
              icon={<ShieldCheck size={18} aria-hidden />}
            />
            <Stat tone="fairness" value="0.001" label="difference between women and men" detail="The model works almost equally well for both." icon={<Scale size={18} aria-hidden />} />
            <Stat tone="brand" value="ε = 8" label="privacy guarantee for every patient" detail="Checked against Opacus, a standard privacy library." icon={<Lock size={18} aria-hidden />} />
          </div>

          <div className="mt-10 grid gap-3 lg:grid-cols-[4fr_1fr]">
            <div>
              <p className="font-semibold text-ink">What CARE-DP improves</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { t: "Upload", c: "border-t-efficiency-base", d: "How much data each hospital sends per round.", b: "Lower is better" },
                  { t: "Privacy loss", c: "border-t-privacy", d: "How much the model can reveal about a high-risk patient (ε).", b: "Lower is safer" },
                  { t: "Attack success", c: "border-t-privacy", d: "How well an attacker can tell if a high-risk patient was used.", b: "0.5 = only guessing" },
                  { t: "Fairness gap", c: "border-t-fairness-base", d: "Difference in how often sick women and sick men are detected.", b: "Lower is fairer" },
                ].map((m) => (
                  <div key={m.t} className={clsx("card h-full border-t-4 p-4", m.c)}>
                    <p className="font-semibold text-ink">{m.t}</p>
                    <p className="mt-1 text-sm text-ink-600">{m.d}</p>
                    <p className="mt-2 text-xs font-semibold text-ink-500">{m.b}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-ink">What it must keep</p>
              <div className="card mt-3 h-[calc(100%-2.25rem)] border-t-4 border-dashed border-t-ink-400 p-4">
                <p className="font-semibold text-ink">Accuracy (AUROC)</p>
                <p className="mt-1 text-sm text-ink-600">How well the model finds the 14 diseases.</p>
                <p className="mt-2 text-xs font-semibold text-ink-500">Should stay close to DP-SGD</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-6 rounded bg-ok-light ring-1 ring-ok/30" aria-hidden />
              Best value in the column (values equal within measurement noise are all marked)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-1.5 rounded bg-brand" aria-hidden />
              Our method
            </span>
          </div>
          <CompareTable />

          <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="card p-6">
              <p className="font-semibold text-ink">What CARE-DP achieves compared with existing methods</p>
              <ul className="mt-4 grid gap-3 text-sm text-ink-600">
                {[
                  ["Upload", "Sends 1.68 MB per round instead of 33.6 MB (95% less). Top-k sends the same amount but is less accurate in all 5 runs."],
                  ["Privacy loss", `High-risk patients end at ε ${care.real_eps_exposed_mean?.toFixed(2)}; every existing method at ε = 8 leaves them at 7.52–7.75. Only DP-SGD at ε = 4 matches this, and it needs 20× more upload.`],
                  ["Attack success", `Lowest of all methods: ${care.upload_mia_auc_vulnerable?.toFixed(3)}, against 0.559–0.582 for the others.`],
                  ["Fairness gap", `Smallest gap with compression only (${guided.eo_std_diff?.toFixed(3)}), joint best with the SDP rule. Full CARE-DP also stays below chance level.`],
                  ["Accuracy kept", `With compression only, ${guided.auroc.toFixed(3)} against ${dp.auroc.toFixed(3)} for DP-SGD: no measurable difference, and the second best of all private methods. The full method is ${care.auroc.toFixed(3)}, about one point lower, in exchange for halving the privacy loss of high-risk patients.`],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-start gap-3">
                    <Check size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden />
                    <span>
                      <strong className="text-ink">{k}: </strong>
                      {v}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6 text-sm text-ink-600">
              <p className="font-semibold text-ink">Why accuracy is a check, not the goal</p>
              <p className="mt-2">
                Adding privacy noise always costs some accuracy. Without any privacy our model reaches {fed.auroc.toFixed(3)}, the same
                level as the original NIH study (0.745, Wang et al., 2017). Every private method lands between 0.647 and 0.676.
              </p>
              <p className="mt-2">
                So the question is not &quot;who has the highest accuracy&quot;. It is &quot;who gives the most privacy, fairness and
                savings while keeping accuracy close&quot;. CARE-DP does.
              </p>
            </div>
          </div>

          <Link href="/results/" className="btn-secondary mt-6">
            See all result charts <ArrowRight size={16} aria-hidden />
          </Link>
        </section>

        {/* 6 Conclusion */}
        <section>
          <StoryHeader n={6} id="conclusion" title="Conclusion" />
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="card p-6">
              <p className="leading-relaxed text-ink-700">
                CARE-DP shows that hospitals can train a chest X-ray model together while handling privacy, fairness and upload size
                at the same time, under one privacy guarantee. Compared with DP-SGD, it sends 95% less data, halves the privacy loss of
                high-risk patients and serves women and men equally, with accuracy close to DP-SGD (the same with compression only).
                The same pattern held on a second dataset.
              </p>
              <p className="mt-4 leading-relaxed text-ink-700">
                In practice, a hospital network can pick the setting that fits its priority: compression only when bandwidth matters
                most, or the full method when the strongest protection for high-risk patients matters most.
              </p>
            </div>
            <div className="card p-6">
              <p className="font-semibold text-ink">Next steps</p>
              <ul className="mt-3 grid gap-2 text-sm text-ink-600">
                <li>• Run with real hospitals and their own scanners</li>
                <li>• Add age groups to the fairness check</li>
                <li>• Add secure aggregation so the server sees only the total</li>
                <li>• Apply CARE-DP to other medical images, such as CT and MRI</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border border-line bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Building2 size={22} className="mt-0.5 shrink-0 text-brand" aria-hidden />
              <div>
                <p className="font-semibold text-ink">How would a hospital use this?</p>
                <p className="mt-1 text-sm text-ink-600">Try the hospital portal: prepare data, check the settings, train and get the report, step by step.</p>
              </div>
            </div>
            <Link href="/portal/" className="btn-primary shrink-0">
              Open the hospital portal <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-32">
          <h2 className="text-xl font-bold">Common questions</h2>
          <div className="card mt-4 divide-y divide-line">
            {faqs.map(([q, a]) => (
              <details key={q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                  {q}
                  <ChevronDown size={18} className="shrink-0 text-ink-500 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
