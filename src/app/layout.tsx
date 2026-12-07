import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";

import { StagingBadge } from "@/components/ui/StagingBadge";
import { isStaging, siteUrl } from "@/sanity/env";

import "./globals.css";

/* The variable font, so the 800 and 900 headings are real weights on devices
   that do not fall through to the system face. */
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  // Read from the environment rather than hard-coded, so staging and preview
  // deploys generate canonical and OG URLs that point at themselves instead
  // of at production.
  metadataBase: new URL(siteUrl),
  title: {
    default: "Solomon Nyamson — Analytics Engineer",
    template: "%s | Solomon Nyamson",
  },
  description:
    "Analytics engineer specialising in monitoring & evaluation, humanitarian data analysis and ESG reporting.",
  openGraph: {
    title: "Solomon Nyamson — Analytics Engineer",
    description:
      "Monitoring & evaluation, humanitarian data analysis and ESG reporting, built as tested data pipelines.",
    type: "website",
  },
  // Belt and braces alongside robots.ts: a stray link into staging should
  // not put draft content into anyone's index.
  ...(isStaging
    ? { robots: { index: false, follow: false, nocache: true } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* Browser extensions (password managers, grammar tools, translators)
       stamp attributes onto <html> before React hydrates, which React then
       reports as a mismatch. This suppresses that — and only that: React
       applies suppressHydrationWarning one level deep, to this element's own
       attributes, so genuine mismatches anywhere inside still surface. */
    <html
      lang="en"
      className={interTight.variable}
      suppressHydrationWarning
    >
      <body>
        {children}
        <StagingBadge />

        {/* Production only. Staging is a real deployment serving draft
            content to whoever is reviewing it, and its page views are not
            page views — counting them would put internal traffic in the
            same number as the audience. Drop the condition if you would
            rather see staging in the figures. */}
        {isStaging ? null : <Analytics />}
      </body>
    </html>
  );
}
