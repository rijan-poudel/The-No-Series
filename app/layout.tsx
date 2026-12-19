import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./tokens.css";
import "./styles.css";
import { catalogVersion, marketSummary } from "../src/data/market";
import { SiteShell } from "../src/ui/shell";

export const metadata: Metadata = {
  title: "No. 01 — Money | The No Series",
  description:
    "Independent fixed deposit and dollar card comparisons for Nepal.",
  robots: { index: false, follow: true },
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
