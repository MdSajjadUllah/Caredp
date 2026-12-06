import clsx from "clsx";
import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="bg-brand-deep text-white">
      <div className="container-page py-12 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-sky">{eyebrow}</p>
        <h1 className="mt-3 max-w-4xl text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        {lead && <div className="mt-4 max-w-3xl text-lg text-white/80">{lead}</div>}
        {children}
      </div>
    </div>
  );
}

export function Section({
  id,
  title,
  intro,
  children,
  className,
}: {
  id?: string;
  title?: string;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={clsx("container-page scroll-mt-24 py-12", className)}>
      {title && <h2 className="text-2xl font-bold sm:text-[28px]">{title}</h2>}
      {intro && <div className="mt-3 max-w-3xl text-ink-600">{intro}</div>}
      <div className={clsx(title || intro ? "mt-8" : "")}>{children}</div>
    </section>
  );
}

type Tone = "privacy" | "fairness" | "efficiency" | "explain" | "validation" | "ours" | "brand" | "neutral" | "ok" | "warn";

const toneText: Record<Tone, string> = {
  privacy: "text-privacy",
  fairness: "text-fairness",
  efficiency: "text-efficiency",
  explain: "text-explain",
  validation: "text-validation",
  ours: "text-ours",
  brand: "text-brand",
  neutral: "text-ink-600",
  ok: "text-ok",
  warn: "text-warn",
};
const toneBg: Record<Tone, string> = {
  privacy: "bg-privacy-light",
  fairness: "bg-fairness-light",
  efficiency: "bg-efficiency-light",
  explain: "bg-explain-light",
  validation: "bg-validation-light",
  ours: "bg-ours-light",
  brand: "bg-brand-light",
  neutral: "bg-paper",
  ok: "bg-ok-light",
  warn: "bg-warn-light",
};
const toneBar: Record<Tone, string> = {
  privacy: "bg-privacy",
  fairness: "bg-fairness-base",
  efficiency: "bg-efficiency-base",
  explain: "bg-explain-base",
  validation: "bg-validation-base",
  ours: "bg-ours-base",
  brand: "bg-brand",
  neutral: "bg-ink-400",
  ok: "bg-ok",
  warn: "bg-warn",
};

export function Stat({
  value,
  label,
  detail,
  tone = "brand",
  icon,
}: {
  value: ReactNode;
  label: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
  icon?: ReactNode;
}) {
  return (
    <div className="card relative overflow-hidden p-5">
      <span className={clsx("absolute inset-x-0 top-0 h-1", toneBar[tone])} aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <p className={clsx("num text-3xl font-bold tracking-tight sm:text-[34px]", toneText[tone])}>{value}</p>
        {icon && <span className={clsx("rounded-lg p-2", toneBg[tone], toneText[tone])}>{icon}</span>}
      </div>
      <p className="mt-2 text-[15px] font-semibold leading-snug text-ink">{label}</p>
      {detail && <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{detail}</p>}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        toneBg[tone],
        toneText[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Evidence({ level }: { level: "confirmed" | "seeds5" | "seeds3" | "seeds2" | "exploratory" | "audit" }) {
  const map = {
    confirmed: { tone: "ok" as Tone, text: "Pre-registered · confirmed" },
    seeds5: { tone: "ok" as Tone, text: "5 seeds · paired test" },
    seeds3: { tone: "neutral" as Tone, text: "3 seeds" },
    seeds2: { tone: "neutral" as Tone, text: "2 seeds · replication" },
    exploratory: { tone: "warn" as Tone, text: "Exploratory · 1 seed" },
    audit: { tone: "ok" as Tone, text: "Audit · passed" },
  }[level];
  return <Badge tone={map.tone}>{map.text}</Badge>;
}

export function ChartCard({
  title,
  subtitle,
  badge,
  children,
  note,
  className,
}: {
  title: string;
  subtitle?: ReactNode;
  badge?: ReactNode;
  children: ReactNode;
  note?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={clsx("card flex flex-col p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold">{title}</h3>
          {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
        </div>
        {badge}
      </div>
      <div className="mt-4 flex-1">{children}</div>
      {note && <figcaption className="mt-4 border-t border-line-soft pt-3 text-sm text-ink-500">{note}</figcaption>}
    </figure>
  );
}

const toneBorder: Record<Tone, string> = {
  privacy: "border-privacy",
  fairness: "border-fairness-base",
  efficiency: "border-efficiency-base",
  explain: "border-explain-base",
  validation: "border-validation-base",
  ours: "border-ours-base",
  brand: "border-brand",
  neutral: "border-ink-400",
  ok: "border-ok",
  warn: "border-warn",
};

export function Callout({ tone = "brand", title, children }: { tone?: Tone; title?: string; children: ReactNode }) {
  return (
    <div className={clsx("rounded-r-xl border-l-4 p-5", toneBg[tone], toneBorder[tone])}>
      {title && <p className={clsx("font-semibold", toneText[tone])}>{title}</p>}
      <div className={clsx("text-[15px] text-ink-700", title && "mt-1.5")}>{children}</div>
    </div>
  );
}

export function KeyValue({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line-soft">
      {rows.map(([k, v], i) => (
        <div key={i} className="grid grid-cols-[1fr_auto] gap-4 py-2.5 text-sm">
          <dt className="text-ink-500">{k}</dt>
          <dd className="num text-right font-medium text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
