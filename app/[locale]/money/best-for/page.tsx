import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import type { Release } from "../../../../src/domain/model";
import {
  editorialPicks,
  priorityQuery,
  type Priority,
} from "../../../../src/domain/picks";
import {
  isLocale,
  t,
  productPath,
  moneyPath,
  type Label,
} from "../../../../src/ui/copy";
import { Editorial } from "../../../../src/ui/editorial";
import { PickNote } from "../../../../src/ui/guide";
import { pageMetadata } from "../../../../src/ui/page-metadata";

export const dynamic = "force-dynamic";

type Pick = ReturnType<typeof editorialPicks>["rows"][number];
type FindBestOutput = {
  release: {
    kind: Release["kind"];
    revoked: boolean;
    unavailable: boolean;
  };
  editorial: {
    leaders: Pick[];
    rows: Pick[];
  };
};

const goals: readonly { label: Label; choice: Priority }[] = [
  {
    label: "oneYearMaturity",
    choice: { product: "fixed-deposits", term: 12, payout: "maturity" },
  },
  {
    label: "oneYearQuarterly",
    choice: { product: "fixed-deposits", term: 12, payout: "quarterly" },
  },
  {
    label: "openVirtual",
    choice: { product: "dollar-cards", fee: "issuance", form: "virtual" },
  },
  {
    label: "reloadVirtualApp",
    choice: { product: "dollar-cards", fee: "app", form: "virtual" },
  },
  {
    label: "reloadVirtualBranch",
    choice: { product: "dollar-cards", fee: "branch", form: "virtual" },
  },
];

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return pageMetadata((await params).locale, "bestFor", "bestForIntro");
}

export default async function BestFor({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const responses = await Promise.all(
    goals.map(async (goal) => ({
      ...goal,
      data: await callMcpTool<FindBestOutput>("money_find_best", {
        ...goal.choice,
        includeObserved: false,
      }),
    })),
  );

  const firstRelease = responses[0]?.data.release;
  const demo = firstRelease?.kind === "demo";
  const unavailable = firstRelease?.unavailable ?? false;
  const hasAnyLeader = responses.some(
    (r) => r.data.editorial.leaders.length > 0,
  );

  return (
    <Editorial
      locale={locale}
      title={t(locale, "bestFor")}
      lede={t(locale, "bestForIntro")}
    >
      {demo && <p className="demo-banner">{t(locale, "demo")}</p>}
      {unavailable ? (
        <p role="status">{t(locale, "unavailablePicks")}</p>
      ) : (
        !hasAnyLeader && (
          <p className="coverage-note">{t(locale, "noRankedGoals")}</p>
        )
      )}
      <nav className="profile-actions">
        <a href={moneyPath(locale) + "/savings"}>{t(locale, "balanceGoal")}</a>
        <a href={moneyPath(locale) + "/usage-cost"}>{t(locale, "usageCost")}</a>
        <a href={moneyPath(locale) + "/resolve"}>{t(locale, "resolveLink")}</a>
      </nav>
      {responses.map(({ label, choice, data }) => {
        const path = productPath(locale, choice.product);
        const query = priorityQuery(choice);
        const leaders = data.editorial.leaders;
        return (
          <section key={label} className="goal-section panel-card">
            <h2>{t(locale, label)}</h2>
            {leaders.map((row) => (
              <PickNote
                key={row.offer.id}
                locale={locale}
                row={row}
                path={path}
                query={query}
                demo={demo}
              />
            ))}
            {!leaders.length && hasAnyLeader && (
              <p>{t(locale, "noVerifiedPicks")}</p>
            )}
            <a href={path + query + "#picks"}>
              {t(
                locale,
                choice.product === "fixed-deposits"
                  ? "compareDeposits"
                  : "compareCardFees",
              )}{" "}
              →
            </a>
          </section>
        );
      })}
      <section className="goal-section panel-card">
        <h2>{t(locale, "mobileGoal")}</h2>
        <a href={moneyPath(locale) + "/mobile-banking"}>
          {t(locale, "mobileBankingFees")} →
        </a>
      </section>
    </Editorial>
  );
}
