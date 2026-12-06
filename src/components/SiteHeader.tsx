"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import clsx from "clsx";
import { nav } from "@/lib/site";

export default function SiteHeader() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);


  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.replace(/\/$/, "")));

  return (
    <header className="sticky top-0 z-40 print:hidden border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 no-underline" aria-label="CARE-DP home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-[13px] font-bold text-white" aria-hidden>
            C
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-bold tracking-tight text-ink">CARE-DP</span>
            <span className="hidden text-[11px] text-ink-500 sm:block">Federated learning for chest X-rays</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={clsx(
                    "rounded-md px-3 py-2 text-sm font-medium no-underline transition-colors",
                    isActive(n.href) ? "bg-brand-light text-brand" : "text-ink-600 hover:bg-paper hover:text-ink",
                  )}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-white md:hidden">
          <ul className="container-page grid gap-1 py-3">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={clsx(
                    "block rounded-md px-3 py-2.5 text-[15px] font-medium no-underline",
                    isActive(n.href) ? "bg-brand-light text-brand" : "text-ink-600",
                  )}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
