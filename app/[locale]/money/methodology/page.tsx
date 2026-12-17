import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import { isLocale, moneyPath, t } from "../../../../src/ui/copy";
import { Editorial } from "../../../../src/ui/editorial";

export const dynamic = "force-dynamic";

type MethodologyOutput = {
  version: string;
  freshnessDays: number;
  timeZone: string;
  rounding: string;
  yearBasis: string;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(locale, "methodTitle", "methodDescription");
}

export default async function Methodology({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const method = await callMcpTool<MethodologyOutput>("money_get_methodology");

  return (
    <Editorial
      locale={locale}
      title={t(locale, "methodTitle")}
      eyebrow={`Methodology ${method.version} · ${method.timeZone}`}
    >
      <ol className="method-steps">
        {(["verifySource", "matchChoice", "orderPicks"] as const).map(
          (step) => (
            <li key={step}>{t(locale, step)}</li>
          ),
        )}
      </ol>
      <div className="cost-breakdown-grid">
        {(
          [
            "methodEditorialDeposit",
            "methodEditorialCard",
            "methodMobile",
            "methodFresh",
            "methodPrivacy",
          ] as const
        ).map((section) => (
          <section className="panel-card" key={section}>
            <h2>{t(locale, section)}</h2>
            <p>{t(locale, `${section}Text`)}</p>
            {section === "methodFresh" && (
              <p className="editorial-meta" style={{ marginTop: 8 }}>
                {t(locale, "dateBasis")}
              </p>
            )}
          </section>
        ))}
      </div>
      <Link className="trust-link" href={moneyPath(locale) + "/coverage"}>
        {t(locale, "coverage")} →
      </Link>
    </Editorial>
  );
}
