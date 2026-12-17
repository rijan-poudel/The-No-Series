import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../../src/mcp/client";
import type { CostBreakdown } from "../../../../../src/data/market";
import type { TariffReading } from "../../../../../src/data/tariffs";
import { depositTerms } from "../../../../../src/domain/picks";
import {
  savingsBalance,
  minimumStatus,
} from "../../../../../src/domain/savings-balance";
import { verificationDate } from "../../../../../src/ui/verification-date";
import {
  BankPairForm,
  type PairProduct,
} from "../../../../../src/ui/bank-pair-form";
import { CopyComparisonLink } from "../../../../../src/ui/copy-comparison-link";
import { Editorial } from "../../../../../src/ui/editorial";
import { pageMetadata } from "../../../../../src/ui/page-metadata";
import {
  t,
  local,
  amountText,
  numberText,
  moneyPath,
  isLocale,
  type Locale,
  type Label,
} from "../../../../../src/ui/copy";
import type {
  McpBankSummary,
  McpListBanksOutput,
  McpLiveNoticesOutput,
} from "../../../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

const cardFeeEvents = ["issuance", "reload", "payment", "renewal"] as const;

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return pageMetadata((await params).locale, "intentCompare", "pairIntro");
}

type Charge = TariffReading["charges"][number];
const criteria: {
  label: Label;
  product: "mobileBankingFees" | "dollarCardFees";
  match: (fee: Charge) => boolean;
}[] = [
  {
    product: "mobileBankingFees",
    label: "mobileSignupFee",
    match: (fee) => !!fee.registrationBasis,
  },
  {
    product: "mobileBankingFees",
    label: "mobileAnnualFee",
    match: (fee) => !!fee.annualBasis,
  },
  {
    product: "mobileBankingFees",
    label: "comparePinReset",
    match: (fee) => !!fee.pinResetChannel,
  },
  ...cardFeeEvents.map((event) => ({
    product: "dollarCardFees" as const,
    label: (event === "renewal" ? "cardRenewal" : event) as Label,
    match: (fee: Charge) => fee.cardFee?.event === event,
  })),
];

function feeCell(
  locale: Locale,
  entries: { reading: TariffReading; fee: Charge }[],
) {
  if (!entries.length) return t(locale, "mobileFeeUnknown");
  return entries.map(({ reading, fee }) => (
    <div className="fee-cell" key={reading.product + fee.event.en}>
      <strong>
        {fee.unit === "percent"
          ? numberText(locale, fee.value) + "%"
          : amountText(locale, fee.value, fee.unit)}
      </strong>
      <span>{local(locale, fee.event)}</span>
      {(fee.registrationBasis === "per-account" ||
        fee.annualBasis === "per-account") && (
        <small>{t(locale, "feePerAccount")}</small>
      )}
      {fee.pinResetChannel === "unspecified" && (
        <small>{t(locale, "pinResetChannelUnknown")}</small>
      )}
      {fee.cardFee?.scope && <span>{t(locale, fee.cardFee.scope)}</span>}
      {fee.minimumUsd && (
        <span>
          {t(locale, "feeMinimum")} {amountText(locale, fee.minimumUsd, "USD")}
        </span>
      )}
      <small>
        {reading.product} ·{" "}
        <a href={reading.source}>
          {local(locale, reading.edition)} · {reading.section}
        </a>
      </small>
    </div>
  ));
}

type GetBankOutput = { bank: McpBankSummary; breakdown: CostBreakdown };

export default async function CompareBanks({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{
    a?: string;
    b?: string;
    term?: string;
    product?: string;
    fees?: string;
    balance?: string | string[];
  }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const {
    a,
    b,
    term: requestedTerm,
    product,
    fees,
    balance,
  } = await searchParams;

  const [listed, liveNoticeRes] = await Promise.all([
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<McpLiveNoticesOutput>("money_get_live_notices"),
  ]);
  const noticeBanks = liveNoticeRes.banks;
  const options = listed.banks.map((bank) => {
    const coverage: PairProduct[] = [];
    if (bank.coverage.savings === "decoded") coverage.push("savingsAccounts");
    if (Object.hasOwn(noticeBanks, bank.id)) coverage.push("fixed");
    if (bank.coverage.dollarCards === "decoded")
      coverage.push("dollarCardFees");
    if (bank.coverage.mobileBanking === "decoded")
      coverage.push("mobileBankingFees");
    return { id: bank.id, name: bank.name, coverage };
  });

  const focus: PairProduct =
    product === "fixed" ||
    product === "savingsAccounts" ||
    product === "mobileBankingFees" ||
    product === "dollarCardFees"
      ? product
      : "all";
  const showSavings = focus === "all" || focus === "savingsAccounts";
  const planned = savingsBalance(showSavings ? balance : undefined);
  const showDeposits = focus === "all" || focus === "fixed";
  const term =
    depositTerms.find((value) => String(value) === requestedTerm) ?? 12;

  const leftBank = listed.banks.find((bank) => bank.id === a);
  const rightBank = listed.banks.find((bank) => bank.id === b);
  const validPair =
    leftBank && rightBank && leftBank.id !== rightBank.id
      ? [leftBank, rightBank]
      : [];

  const pairDetails =
    validPair.length === 2
      ? await Promise.all(
          validPair.map((bank) =>
            callMcpTool<GetBankOutput>("money_get_bank", {
              bank: bank.id,
              locale,
            }),
          ),
        )
      : [];
  const notices =
    showDeposits &&
    validPair.some((bank) => Object.hasOwn(noticeBanks, bank.id))
      ? liveNoticeRes.notices.filter(
          (
            row,
          ): row is {
            bank: string;
            effective: string;
            rates: { term: number; rate: string }[];
          } => Array.isArray(row.rates),
        )
      : [];

  const path = moneyPath(locale) + "/banks";
  const feeRows = criteria
    .filter((row) => focus === "all" || row.product === focus)
    .map((row) => {
      const cells = pairDetails.map(({ breakdown }) => {
        const readings = [
          ...breakdown.dollarCards.readings,
          ...breakdown.mobileBanking.readings,
        ];
        return readings.flatMap((reading) =>
          reading.charges.filter(row.match).map((fee) => ({ reading, fee })),
        );
      });
      return {
        ...row,
        cells,
        both: cells.length === 2 && cells.every((cell) => cell.length > 0),
      };
    });

  const filter = fees === "both" || fees === "gaps" ? fees : "all";
  const shownFees = feeRows.filter(
    (row) => filter === "all" || row.both === (filter === "both"),
  );

  function filterHref(value: string) {
    const query = new URLSearchParams({
      a: leftBank?.id ?? "",
      b: rightBank?.id ?? "",
      product: focus,
      term: String(term),
    });
    if (planned.text) query.set("balance", planned.text);
    if (value !== "all" && feeRows.length) query.set("fees", value);
    return path + "/compare?" + query + "#results";
  }

  return (
    <Editorial
      locale={locale}
      title={t(locale, "intentCompare")}
      eyebrow={t(locale, "compareDesk")}
      lede={t(locale, "pairIntro")}
      back={path}
    >
      <div className="quick-bank-chips" style={{ marginTop: 0 }}>
        <span className="editorial-meta">{t(locale, "quickPresets")}:</span>
        <Link href={path + "/compare?a=everest&b=nepal-sbi#results"}>
          Everest vs Nepal SBI
        </Link>
        <Link
          href={
            path + "/compare?a=nmb&b=nic-asia&product=dollarCardFees#results"
          }
        >
          NMB vs NIC Asia ({t(locale, "dollarCardFees")})
        </Link>
        <Link
          href={
            path +
            "/compare?a=nepal&b=sangrila&product=savingsAccounts&balance=1000#results"
          }
        >
          Nepal Bank vs Sangrila ({t(locale, "savingsNav")})
        </Link>
      </div>

      <BankPairForm
        key={[focus, leftBank?.id, rightBank?.id, term, planned.text].join("/")}
        locale={locale}
        options={options}
        initialProduct={focus}
        first={leftBank?.id ?? ""}
        second={leftBank?.id === rightBank?.id ? "" : (rightBank?.id ?? "")}
        term={term}
        terms={depositTerms}
        balance={planned.text}
      />
      {planned.invalid && <p role="alert">{t(locale, "balanceInvalid")}</p>}
      {a && b && !validPair.length && (
        <p role="status">{t(locale, "differentBanks")}</p>
      )}
      {pairDetails.length > 0 && (
        <section
          className="panel-card"
          id="results"
          tabIndex={-1}
          aria-label={t(locale, "intentCompare")}
        >
          {feeRows.length > 0 && (
            <p className="editorial-meta">{t(locale, "feeContext")}</p>
          )}
          {showDeposits && (
            <p className="editorial-meta">{t(locale, "noticeScope")}</p>
          )}
          {feeRows.length > 0 && (
            <nav className="fee-view" aria-label={t(locale, "filterFeeRows")}>
              {(
                [
                  ["all", "allFeeRows", feeRows.length],
                  [
                    "both",
                    "bothFeeRows",
                    feeRows.filter((row) => row.both).length,
                  ],
                  [
                    "gaps",
                    "gapFeeRows",
                    feeRows.filter((row) => !row.both).length,
                  ],
                ] as const
              ).map(([value, label, count]) => (
                <a
                  key={value}
                  href={filterHref(value)}
                  aria-current={value === filter ? "page" : undefined}
                >
                  {t(locale, label)} <span>{numberText(locale, count)}</span>
                </a>
              ))}
            </nav>
          )}
          <div className="table-scroll">
            <table className="mobile-fee-table pair-table">
              <caption>{t(locale, "intentCompare")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t(locale, "mobileFeeBank")}</th>
                  {pairDetails.map(({ bank }) => (
                    <th scope="col" key={bank.id}>
                      <a href={path + "/" + bank.id}>{bank.name}</a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    <a href={listed.registrySource}>
                      {t(locale, "workingArea")}
                    </a>
                    <small>{t(locale, "registryEdition")}</small>
                  </th>
                  {pairDetails.map(({ bank }) => (
                    <td key={bank.id}>{local(locale, bank.area)}</td>
                  ))}
                </tr>
                {showSavings && (
                  <>
                    <tr>
                      <th scope="row">
                        {t(locale, "savingsAccounts")}
                        <small>
                          {pairDetails[0].breakdown.savings.edition[locale]} ·{" "}
                          {verificationDate(
                            locale,
                            pairDetails[0].breakdown.savings.checked ??
                              "2026-11-26",
                          )}
                        </small>
                      </th>
                      {pairDetails.map(({ bank, breakdown }) => {
                        const s = breakdown.savings;
                        return (
                          <td key={bank.id}>
                            {s.state === "decoded" && s.account ? (
                              <a href={s.source}>{s.account}</a>
                            ) : (
                              t(locale, "noSavingsReading")
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <th scope="row">{t(locale, "yearlyRate")}</th>
                      {pairDetails.map(({ bank, breakdown }) => (
                        <td key={bank.id}>
                          {breakdown.savings.annualPercent
                            ? numberText(
                                locale,
                                breakdown.savings.annualPercent,
                                2,
                              ) + "%"
                            : t(locale, "unknown")}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row">{t(locale, "savingsMinimum")}</th>
                      {pairDetails.map(({ bank, breakdown }) => {
                        const s = breakdown.savings;
                        return (
                          <td key={bank.id}>
                            {s.minimumNpr == null
                              ? t(locale, "balanceUnknown")
                              : amountText(locale, s.minimumNpr)}
                            {s.minimumSource && (
                              <small>
                                <a href={s.minimumSource}>
                                  {t(locale, "accountTerms")}
                                  {s.minimumChecked &&
                                    " · " +
                                      verificationDate(
                                        locale,
                                        s.minimumChecked,
                                      )}
                                </a>
                              </small>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    {planned.amount && (
                      <tr>
                        <th scope="row">
                          {t(locale, "balanceStatus")}
                          <small>{amountText(locale, planned.amount)}</small>
                        </th>
                        {pairDetails.map(({ bank, breakdown }) => (
                          <td key={bank.id}>
                            {t(
                              locale,
                              minimumStatus(
                                planned.amount!,
                                breakdown.savings.minimumNpr,
                              ),
                            )}
                          </td>
                        ))}
                      </tr>
                    )}
                  </>
                )}
                {showDeposits && (
                  <tr>
                    <th scope="row">
                      {t(locale, "fixed")} · {numberText(locale, term)}{" "}
                      {t(locale, "months")}
                    </th>
                    {pairDetails.map(({ bank, breakdown }) => {
                      const notice = notices.find(
                        (entry) => entry.bank === bank.id,
                      );
                      const rate = notice?.rates.find(
                        (row) => row.term === term,
                      );
                      const obs = breakdown.fixedDeposits.observations.find(
                        (row) =>
                          row.status === "observed" &&
                          row.annualRate &&
                          (row.minimumMonths == null ||
                            term >= row.minimumMonths) &&
                          (row.maximumMonths == null ||
                            term <= row.maximumMonths),
                      );
                      return (
                        <td key={bank.id}>
                          {notice && rate ? (
                            <>
                              <strong>
                                {numberText(locale, rate.rate.slice(0, -1))}%
                              </strong>
                              <small>
                                <a href={noticeBanks[notice.bank].url}>
                                  {notice.effective}
                                </a>
                              </small>
                            </>
                          ) : obs ? (
                            <>
                              <strong>
                                {numberText(locale, obs.annualRate!, 2)}%
                              </strong>
                              <small>
                                <a href={obs.source}>
                                  {obs.effectiveLabel ?? obs.checkedOn} ·{" "}
                                  {t(locale, "pendingReview")}
                                </a>
                              </small>
                            </>
                          ) : (
                            t(locale, "mobileFeeUnknown")
                          )}
                        </td>
                      );
                    })}
                  </tr>
                )}
                {feeRows.length > 0 && shownFees.length === 0 && (
                  <tr>
                    <td colSpan={3}>
                      {t(
                        locale,
                        filter === "both" ? "noSharedFeeRows" : "noGapFeeRows",
                      )}
                    </td>
                  </tr>
                )}
                {shownFees.map(({ label, product, cells }) => (
                  <tr key={label}>
                    <th scope="row">
                      {t(locale, product)} · {t(locale, label)}
                    </th>
                    {pairDetails.map(({ bank }, index) => (
                      <td key={bank.id}>{feeCell(locale, cells[index])}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">{t(locale, "officialSources")}</th>
                  {pairDetails.map(({ bank, breakdown }) => {
                    const publisher = breakdown.officialSources.find(
                      (s) =>
                        s.kind === "rates" ||
                        s.kind === "deposits" ||
                        s.kind === "website",
                    );
                    const tariff = breakdown.officialSources.find(
                      (s) => s.kind === "tariff",
                    );
                    return (
                      <td key={bank.id}>
                        {(showDeposits || showSavings || !tariff) &&
                          publisher && (
                            <a href={publisher.url}>
                              {t(
                                locale,
                                publisher.kind === "rates"
                                  ? "publisherRates"
                                  : publisher.kind === "deposits"
                                    ? "publisherDeposits"
                                    : "publisherSite",
                              )}
                            </a>
                          )}
                        {feeRows.length > 0 && tariff && (
                          <div>
                            <a href={tariff.url}>
                              {t(locale, "officialSchedule")}
                            </a>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
          <CopyComparisonLink
            key={filterHref(filter)}
            locale={locale}
            path={filterHref(filter)}
          />
        </section>
      )}
    </Editorial>
  );
}
