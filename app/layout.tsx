import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./tokens.css";
import "./styles.css";
import "./stitch.css";
import { catalogVersion, marketSummary } from "../src/data/market";
import { robotsPolicy, siteOrigin } from "../src/ui/page-metadata";
import { SiteShell } from "../src/ui/shell";

export const metadata: Metadata = {
  ...(siteOrigin ? { metadataBase: new URL(siteOrigin) } : {}),
  title: "No. 01 — Money | The No Series",
  description:
    "Independent fixed deposit, savings, dollar card, and mobile banking comparisons for Nepal.",
  robots: robotsPolicy,
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SiteShell
          ranked={false}
          checkedDate={catalogVersion}
          bankCount={marketSummary.institutions.total}
        >
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
