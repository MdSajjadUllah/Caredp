import type { Metadata } from "next";
import { Info, UserCog, HeartHandshake, Database, Network, RefreshCw, ArrowRight } from "lucide-react";
import { PageHeader, Section } from "@/components/ui";
import HospitalPortal from "@/components/HospitalPortal";
import { replay, expData } from "@/lib/data";

export const metadata: Metadata = { title: "Hospital portal" };

const questions = [
  {
    icon: UserCog,
    q: "Who uses this portal?",
    a: "The data or IT admin of a hospital's radiology (X-ray) department, the person who already manages the hospital's X-ray system. Doctors do not need to do anything.",
  },
  {
    icon: HeartHandshake,
    q: "Why would a hospital join?",
    a: "One hospital alone has too few X-rays to train a good model; Hospital 4 has only 338 patients. Together, 8 hospitals train on 35,496 X-rays from 11,269 patients, and no image ever leaves any hospital. Every hospital gets the same final model, patient privacy rules are kept, and uploads are small enough for a slow connection.",
  },
  {
    icon: Database,
    q: "Where does each hospital's data come from?",
    a: "Every hospital already stores its patients' X-rays and radiology reports from daily work, in its X-ray archive (PACS). The disease labels come from those reports. Nothing new has to be collected.",
  },
  {
    icon: Network,
    q: "How are the hospitals connected?",
    a: "A coordinator, for example a research centre, runs the server. Each hospital runs the CARE-DP program on one computer inside the hospital, connected to the server over the internet. Only model updates travel over this connection, never X-rays.",
  },
  {
    icon: RefreshCw,
    q: "What do they do together?",
    a: "They do not share data. In each round the server sends the current model; each hospital improves it with its own X-rays, adds noise and sends back a small update; the server combines the 8 updates. After 25 rounds everyone has one shared model.",
  },
];

const flow = ["X-rays stay in each hospital", "Each hospital trains on its own X-rays", "Sends a small, noisy update", "Server combines the 8 updates", "Shared model goes back to all"];

export default function PortalPage() {
  return (
    <>
      <PageHeader
        eyebrow="Hospital portal"
        title="How a hospital uses CARE-DP"
        lead="This page shows how CARE-DP would be used in a real hospital network: who uses it, why, where the data comes from and how the hospitals work together. Then you can try the portal of one hospital."
      />

      <Section title="How it works in a real hospital network">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {questions.map((x) => (
            <div key={x.q} className="card p-5">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <x.icon size={18} className="shrink-0 text-brand" aria-hidden />
                {x.q}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{x.a}</p>
            </div>
          ))}
          <div className="card border-l-4 border-l-brand bg-brand-light/50 p-5">
            <p className="font-semibold text-ink">What is real and what is a demo here?</p>
            <ul className="mt-2 grid gap-1.5 text-sm text-ink-600">
              <li>
                <strong className="text-ink">Hospitals:</strong> 8 groups of patients from the public NIH dataset, split by patient to act
                like 8 hospitals.
              </li>
              <li>
                <strong className="text-ink">Training:</strong> replays our recorded experiment; nothing trains live.
              </li>
              <li>
                <strong className="text-ink">Numbers:</strong> all come from that experiment.
              </li>
            </ul>
          </div>
        </div>

        <ol className="mt-8 grid gap-2 md:grid-cols-5">
          {flow.map((f, i) => (
            <li key={f} className="flex items-center gap-2">
              <span className="flex flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 py-3 text-sm text-ink">
                <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">{i + 1}</span>
                {f}
              </span>
              {i < flow.length - 1 && <ArrowRight size={16} className="hidden shrink-0 text-ink-400 md:block" aria-hidden />}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-ink-500">Steps 2 to 4 repeat 25 times.</p>
      </Section>

      <Section
        title="Try it: the portal of one hospital"
        intro="You are the admin of one hospital. Follow the four steps: prepare data, check settings, train, and read the report."
      >
        <p className="mb-5 inline-flex items-start gap-2 rounded-lg bg-white px-4 py-3 text-sm text-ink-600 ring-1 ring-line">
          <Info size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden />
          Demo: training replays a recorded run from our experiments. No patient data is shown.
        </p>
        <HospitalPortal
          rows={replay.runs.F111_caredp.rows}
          budget={replay.budget}
          hospitals={expData.hospitals.map((h) => ({
            id: h.id,
            images: h.images,
            patients: h.patients,
            female_pct: h.female_pct,
            mean_age: h.mean_age,
            sigma: h.sigma,
            steps: h.steps,
          }))}
        />
      </Section>
    </>
  );
}
