import armsJson from "@/data/arms.json";
import frontierJson from "@/data/frontier.json";
import isobytesJson from "@/data/isobytes.json";
import factorialJson from "@/data/factorial.json";
import hypothesesJson from "@/data/hypotheses.json";
import xaiJson from "@/data/xai.json";
import chexpertJson from "@/data/chexpert.json";
import ablationsJson from "@/data/ablations.json";
import auditsJson from "@/data/audits.json";
import expDataJson from "@/data/experiment_data.json";
import datasetJson from "@/data/dataset_stats.json";
import consoleJson from "@/data/console.json";
import contrastsJson from "@/data/contrasts.json";

export type Arm = (typeof armsJson)[number];

export const arms = armsJson as Arm[];
export const armBy = (tag: string): Arm => {
  const a = arms.find((x) => x.tag === tag);
  if (!a) throw new Error(`unknown arm ${tag}`);
  return a;
};

export const frontier = frontierJson;
export const isobytes = isobytesJson;
export const factorial = factorialJson;
export const hypotheses = hypothesesJson;
export const xai = xaiJson;
export const xaiBy = (tag: string) => {
  const r = xaiJson.find((x) => x.tag === tag);
  if (!r) throw new Error(`unknown xai tag ${tag}`);
  return r;
};
export const chexpert = chexpertJson;
export const ablations = ablationsJson;
export const audits = auditsJson;
export const expData = expDataJson;
export const dataset = datasetJson;
export const replay = consoleJson;
export const contrasts = contrastsJson;
export const contrast = (label: string, metric: string) => {
  const c = contrastsJson.find((x) => x.contrast === label && x.metric === metric);
  if (!c) throw new Error(`unknown contrast ${label} / ${metric}`);
  return c;
};
