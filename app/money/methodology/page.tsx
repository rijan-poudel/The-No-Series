import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { t } from "../../../src/ui/copy";
import {
  EditorialHeader,
  StitchCard,
  StitchPage,
} from "../../../src/ui/stitch-primitives";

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
    <StitchPage backHref="/money">
      <EditorialHeader
        title="Methodology"
        meta="Independent rules for all 37 licensed banks in Nepal"
      />

      <div className="st-grid-2">
        <StitchCard title="Official tariff PDFs & notices">
          <p className="st-card-lead">
            Every rate and fee links directly to a first-party bank PDF, tariff
            page, or NRB register. No aggregator scrapes or sponsored edits.
          </p>
        </StitchCard>

        <StitchCard title="Standard individual tiers">
          <p className="st-card-lead">
            We compare standard individual NPR accounts and cards on equal
            units. USD and NPR fees are never converted or merged into a single
            ranking.
          </p>
        </StitchCard>

        <StitchCard title="Due-for-recheck flags">
          <p className="st-card-lead">
            Rates and fee schedules carry explicit check dates. Anything past
            our freshness window is flagged as due for recheck instead of
            assuming newer amounts.
          </p>
        </StitchCard>

        <StitchCard title="Inspect all 37 banks">
          <p className="st-card-lead">
            See exactly which products are decoded, observed, due for recheck,
            or still missing across all 20 Class A and 17 Class B banks.
          </p>
          <Link href="/money/coverage" className="st-link-blue">
            <span>Open data coverage matrix</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </StitchCard>
      </div>

      <div className="st-grid-2">
        <StitchCard muted title={t("methodPrivacy")}>
          <p className="st-card-meta">{t("methodPrivacyText")}</p>
        </StitchCard>
        <StitchCard muted title={t("methodMobile")}>
          <p className="st-card-meta">{t("methodMobileText")}</p>
        </StitchCard>
      </div>
    </StitchPage>
  );
}
