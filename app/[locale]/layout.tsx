import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource-variable/noto-sans-devanagari";
import "../tokens.css";
import "../styles.css";
import "../stitch.css";
import { catalogVersion, marketSummary } from "../../src/data/market";
import { isLocale } from "../../src/ui/copy";
import { SiteShell } from "../../src/ui/shell";

export const metadata: Metadata = {
  title: "No. 01 — Money | The No Series",
  description:
    "Independent fixed deposit, savings, dollar card, and mobile banking comparisons for Nepal.",
  robots: { index: false, follow: true },
};

export default async function Layout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body>
        <SiteShell
          locale={locale}
          checkedDate={catalogVersion}
          bankCount={marketSummary.institutions.total}
        >
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
