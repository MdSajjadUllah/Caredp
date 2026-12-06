import Link from "next/link";
import { nav, site } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-white print:hidden">
      <div className="container-page flex flex-col gap-6 py-10 text-sm text-ink-500 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl">
          <p className="font-semibold text-ink">CARE-DP</p>
          <p className="mt-2">
            Research prototype. Not a medical device and not for diagnosis. All numbers are recorded results from our experiments;
            nothing on this site trains live.
          </p>
          <p className="mt-2">
            X-ray data: NIH Clinical Center,{" "}
            <a href="https://nihcc.app.box.com/v/ChestXray-NIHCC" target="_blank" rel="noreferrer">
              ChestX-ray14
            </a>{" "}
            (Wang et al., CVPR 2017), and Stanford CheXpert (Irvin et al., AAAI 2019).
          </p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
        <ul className="flex gap-5">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="text-ink-600 no-underline hover:text-brand hover:underline">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink-500">{site.version}</p>
        </div>
      </div>
    </footer>
  );
}
