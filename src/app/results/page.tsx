import type { Metadata } from "next";
import { PageHeader, Section, ChartCard, Stat, Badge } from "@/components/ui";
import BarList from "@/components/charts/BarList";
import LineSeriesChart from "@/components/charts/LineSeriesChart";
import XaiViewer from "@/components/XaiViewer";
import { armBy, chexpert, frontier, xaiBy } from "@/lib/data";
import { arm as armColor } from "@/lib/colors";

export const metadata: Metadata = { title: "Results" };

// Existing private methods at ε = 8, then CARE-DP.
const compare = [
  { tag: "B1_dpsgd_uniform", label: "DP-SGD" },
  { tag: "B2_sdp_rule", label: "SDP rule" },
  { tag: "B12_dpsgdf", label: "DP-SGD-F" },
  { tag: "B11_pdp_sgd", label: "PDP-SGD" },
  { tag: "B9_dp_topk_ef", label: "DP-SGD + Top-k" },
  { tag: "F111_caredp", label: "CARE-DP" },
];
const grey = "#A3AEBB";

const sections = [
  ["privacy", "Privacy"],
  ["upload", "Upload size"],
  ["fairness", "Fairness"],
  ["accuracy", "Accuracy"],
  ["explanations", "Explanations"],
  ["second-dataset", "Second dataset"],
];

export default function ResultsPage() {
  const care = armBy("F111_caredp");
  const dp = armBy("B1_dpsgd_uniform");
  const bar = (tag: string, ours = "F111_caredp") => (tag === ours ? armColor.F111_caredp : grey);

  const fairRows = [
    ...compare.filter((c) => c.tag !== "F111_caredp"),
    { tag: "F001_guided", label: "CARE-DP, compression only" },
    { tag: "F111_caredp", label: "CARE-DP, full" },
  ];

  const accRows = [
    { tag: "B0_fedavg_nodp", label: "No privacy (FedAvg), for reference", c: "#D5DCE4" },
    { tag: "B1_dpsgd_uniform", label: "DP-SGD", c: grey },
    { tag: "B2_sdp_rule", label: "SDP rule", c: grey },
    { tag: "B12_dpsgdf", label: "DP-SGD-F", c: grey },
    { tag: "B9_dp_topk_ef", label: "DP-SGD + Top-k", c: grey },
    { tag: "B1e4_dpsgd_eps4", label: "DP-SGD, ε = 4", c: grey },
    { tag: "B11_pdp_sgd", label: "PDP-SGD", c: grey },
    { tag: "F001_guided", label: "CARE-DP, compression only", c: armColor.F111_caredp },
    { tag: "F111_caredp", label: "CARE-DP, full", c: armColor.F111_caredp },
  ];
  const at = (tag: string, e: number) => frontier.find((f) => f.arm === tag && f.eps === e)?.auroc ?? null;
  const sweep = [2, 4, 8, 16].map((e) => ({
    eps: `ε = ${e}`,
    "DP-SGD": at("B1_dpsgd_uniform", e),
    "CARE-DP, compression only": at("F001_guided", e),
    "CARE-DP, full": at("F111_caredp", e),
  }));

  const cx = (t: string) => chexpert.arms.find((a) => a.tag === t)!;
  const cxDp = cx("B1_dpsgd_uniform");
  const cxCare = cx("F111_caredp");

  return (
    <>
      <PageHeader
        eyebrow="Results"
        title="What CARE-DP achieves"
        lead="All results come from 6,000 test X-rays that were never used for training or for choosing settings. Numbers are averages of 5 runs unless marked."
      >
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="rounded-full border border-white/25 bg-white px-3 py-1.5 text-sm text-ink-600 no-underline hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
      </PageHeader>

      {/* Privacy */}
      <Section
        id="privacy"
        title="Privacy"
        intro="Every method keeps all patients within ε = 8. CARE-DP goes further for high-risk patients (the ~20% easiest to identify): their privacy loss halves, and an attack trying to detect them works worse than against any other method we tested."
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Privacy loss of high-risk patients" subtitle="ε, lower is safer · dashed line = limit for every patient">
            <BarList
              ariaLabel="Privacy loss of high-risk patients by method"
              max={8.6}
              decimals={2}
              refValue={8}
              refLabel="limit ε = 8"
              rows={compare.map((c) => ({ label: c.label, value: armBy(c.tag).real_eps_exposed_mean, color: bar(c.tag), highlight: c.tag === "F111_caredp" }))}
            />
          </ChartCard>
          <ChartCard title="Attack success on these patients" subtitle="How well an attacker can tell if they were used · 0.5 = only guessing">
            <BarList
              ariaLabel="Attack success on high-risk patients by method"
              min={0.5}
              max={0.6}
              decimals={3}
              rows={compare.map((c) => ({ label: c.label, value: armBy(c.tag).upload_mia_auc_vulnerable, color: bar(c.tag), highlight: c.tag === "F111_caredp" }))}
            />
          </ChartCard>
        </div>
      </Section>

      {/* Upload */}
      <Section
        id="upload"
        title="Upload size"
        intro={`Each hospital sends ${care.uplink_MB_per_client_round.toFixed(2)} MB per round instead of ${dp.uplink_MB_per_client_round.toFixed(1)} MB. Over a full training run (8 hospitals, 25 rounds) that is 336 MB instead of 6,721 MB.`}
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard title="Data sent per hospital in each round" subtitle="MB, lower is better">
            <BarList
              ariaLabel="Upload per hospital per round by method"
              max={36}
              decimals={2}
              unit=" MB"
              rows={compare.map((c) => ({ label: c.label, value: armBy(c.tag).uplink_MB_per_client_round, color: bar(c.tag), highlight: c.tag === "F111_caredp" }))}
            />
          </ChartCard>
          <div className="card p-6">
            <p className="font-semibold text-ink">Why CARE-DP&apos;s compression is better than Top-k</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-600">
              Both send the same 1.68 MB. Top-k picks what to send <em>after</em> the noise is added, so it keeps a lot of noise.
              CARE-DP picks the most useful 20% of the model <em>before</em> the noise, using public X-rays, so the noise is spread over
              far fewer numbers.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">
              Result: at the same size, CARE-DP&apos;s compression was more accurate than Top-k in all 5 runs, and this passed our
              strictest statistical test.
            </p>
          </div>
        </div>
      </Section>

      {/* Fairness */}
      <Section
        id="fairness"
        title="Fairness"
        intro="The fairness gap is the difference in how often sick women and sick men are detected. Lower is fairer. Below the dashed line, the gap is no bigger than what chance alone would give."
      >
        <ChartCard title="Fairness gap between women and men" subtitle="Lower is fairer · dashed line = typical chance level">
          <BarList
            ariaLabel="Fairness gap by method"
            max={0.035}
            decimals={3}
            refValue={0.019}
            refLabel="chance ≈ 0.019"
            rows={fairRows.map((c) => ({
              label: c.label,
              value: armBy(c.tag).eo_std_diff,
              color: c.tag === "F111_caredp" || c.tag === "F001_guided" ? armColor.F111_caredp : grey,
              highlight: c.tag === "F111_caredp" || c.tag === "F001_guided",
            }))}
          />
        </ChartCard>
      </Section>

      {/* Accuracy */}
      <Section
        id="accuracy"
        title="Accuracy is kept"
        intro="Accuracy (AUROC) is how well the model finds the 14 diseases: 0.5 is guessing, 1 is perfect. Privacy noise lowers it for every private method. The goal is to keep it close to DP-SGD while improving everything else."
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard
            title="Accuracy of every method"
            subtitle="AUROC on 6,000 test X-rays · axis starts at 0.5 (guessing)"
            note={`With compression only, CARE-DP is the second most accurate private method, level with DP-SGD (${armBy("F001_guided").auroc.toFixed(3)} vs ${dp.auroc.toFixed(3)}, no measurable difference). The full method gives up about one point to halve the privacy loss of high-risk patients.`}
          >
            <BarList
              ariaLabel="Accuracy (AUROC) by method"
              min={0.5}
              max={0.8}
              decimals={3}
              rows={accRows.map((r) => ({ label: r.label, value: armBy(r.tag).auroc, color: r.c, highlight: r.tag.startsWith("F") }))}
            />
          </ChartCard>
          <ChartCard
            title="Under strict privacy, CARE-DP keeps much more accuracy"
            subtitle="AUROC at different privacy limits · smaller ε = stronger privacy"
            badge={<Badge tone="neutral">1 run per limit</Badge>}
            note="At the strictest limit (ε = 2), DP-SGD falls to 0.564 while CARE-DP keeps 0.618, and 0.628 with compression only. At looser limits all three are close."
          >
            <LineSeriesChart
              data={sweep}
              xKey="eps"
              yLabel="AUROC"
              yDomain={[0.55, 0.7]}
              decimals={3}
              series={[
                { key: "DP-SGD", name: "DP-SGD", color: armColor.B1_dpsgd_uniform, dashed: true },
                { key: "CARE-DP, compression only", name: "CARE-DP, compression only", color: armColor.F001_guided },
                { key: "CARE-DP, full", name: "CARE-DP, full", color: armColor.F111_caredp },
              ]}
              height={300}
            />
          </ChartCard>
        </div>
      </Section>

      {/* Explanations */}
      <Section
        id="explanations"
        title="Explanations"
        intro={`Heatmaps show where a model looks on the X-ray. CARE-DP's heatmaps match the non-private model as closely as DP-SGD's do (overlap ${xaiBy("F111_caredp").cam.toFixed(2)} vs ${xaiBy("B1_dpsgd_uniform").cam.toFixed(2)}), so our changes do not make the model harder to explain.`}
      >
        <XaiViewer />
      </Section>

      {/* Second dataset */}
      <Section
        id="second-dataset"
        title="Second dataset"
        intro="We repeated the main test on CheXpert, X-rays from a different hospital system. The same pattern holds (average of 2 runs)."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat tone="efficiency" value="95%" label="less data sent" detail={`${cxDp.mb.toFixed(1)} MB → ${cxCare.mb.toFixed(2)} MB per hospital per round.`} />
          <Stat
            tone="privacy"
            value={cxCare.eps_exposed?.toFixed(2) ?? ""}
            label="privacy loss of high-risk patients"
            detail={`DP-SGD leaves them at ${cxDp.eps_exposed?.toFixed(2)}.`}
          />
        </div>
      </Section>

      {/* How measured */}
      <Section id="measured" title="How we measured">
        <ul className="card grid gap-2 p-5 text-sm text-ink-600 sm:grid-cols-2">
          <li>• Each patient appears in only one part of the data (hospital, public or test).</li>
          <li>• Settings are chosen on public data only; the test set is used once, at the end.</li>
          <li>• Every method uses the same data, the same 8 hospitals and the same number of rounds.</li>
          <li>• Main results are averages of 5 runs with different random seeds.</li>
          <li>• The privacy calculation was checked against Opacus, a standard privacy library.</li>
          <li>• All 126 planned experiment runs finished.</li>
        </ul>
      </Section>
    </>
  );
}
