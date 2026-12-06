import type { Metadata, Viewport } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { site } from "@/lib/site";

// On Vercel the production URL is provided automatically at build time; NEXT_PUBLIC_SITE_URL overrides it (e.g. a custom domain).
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} · Private, fair and efficient federated learning for chest X-rays`, template: `%s · ${site.name}` },
  description: site.description,
  keywords: ["federated learning", "differential privacy", "fairness", "chest X-ray", "medical imaging"],
  openGraph: {
    title: `${site.name} · Federated learning for chest X-rays`,
    description: site.description,
    type: "website",
    images: ["/images/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1B4F8A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded bg-brand px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
