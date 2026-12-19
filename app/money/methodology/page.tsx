import Link from "next/link";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { t } from "../../../src/ui/copy";
import { Editorial } from "../../../src/ui/editorial";

// The methodology is checked-in copy. Render it once and refresh it hourly.
export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/methodology",
    title: "methodTitle",
    description: "methodDescription",
  });
}

export default async function Methodology() {
  return (
    <Editorial title={t("methodTitle")}>
      <ol className="method-steps">
        {(["verifySource", "matchChoice", "orderPicks"] as const).map(
          (step) => (
            <li key={step}>{t(step)}</li>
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
            <h2>{t(section)}</h2>
            <p>{t(`${section}Text`)}</p>
            {section === "methodFresh" && (
              <p className="editorial-meta" style={{ marginTop: 8 }}>
                {t("dateBasis")}
              </p>
            )}
          </section>
        ))}
      </div>
      <Link className="trust-link" href={"/money/coverage"}>
        {t("coverage")}
      </Link>
    </Editorial>
  );
}
