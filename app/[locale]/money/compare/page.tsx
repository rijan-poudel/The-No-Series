import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import type { CostBreakdown } from "../../../../src/data/market";
import type { TariffReading } from "../../../../src/data/tariffs";
import { depositTerms } from "../../../../src/domain/picks";
import { curatedMobileAnnual } from "../../../../src/domain/usage-cost";
import { noticeBanks as noticeBankLinks } from "../../../../src/editorial/live-notices";
import {
  savingsBalance,
  minimumStatus,
} from "../../../../src/domain/savings-balance";
import { BankAvatar } from "../../../../src/ui/bank-avatar";
import {
  BankPickerForm,
  type PairProduct,
  type PickerBankOption,
} from "../../../../src/ui/bank-picker";
import { CopyComparisonLink } from "../../../../src/ui/copy-comparison-link";
import { Editorial } from "../../../../src/ui/editorial";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import {
  PairComparisonChart,
  type PairChartRow,
} from "../../../../src/ui/rate-chart";
import { DemoNotice } from "../../../../src/ui/results-primitives";
import { verificationDate } from "../../../../src/ui/verification-date";
import {
  t,
  local,
  amountText,
  numberText,
  moneyPath,
  isLocale,
  type Locale,
  type Label,
} from "../../../../src/ui/copy";
import type {
  McpBankSummary,
  McpListBanksOutput,
  McpLiveNoticesOutput,
  McpStatusOutput,
} from "../../../../src/ui/mcp-types";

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
  // Charges in one cell usually share a reading, so the product is named only
  // when they differ and the source link appears once per reading; the dated
  // edition is listed once per bank in the sources row
  const mixed = new Set(entries.map((entry) => entry.reading)).size > 1;
  const linked = new Set<TariffReading>();
  return entries.map(({ reading, fee }) => {
    const firstUse = !linked.has(reading);
    linked.add(reading);
    return (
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
            {t(locale, "feeMinimum")}{" "}
            {amountText(locale, fee.minimumUsd, "USD")}
          </span>
        )}
        {firstUse && (
          <small>
            <a
              href={reading.source}
              title={local(locale, reading.edition)}
              aria-label={`${reading.section} · ${reading.product} · ${local(locale, reading.edition)}`}
            >
              {mixed && reading.product + " · "}
              {reading.section}
            </a>
          </small>
        )}
      </div>
    );
  });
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

  const [listed, status] = await Promise.all([
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<McpStatusOutput>("money_get_status"),
  ]);
  // Which banks publish a live rate notice is static knowledge; the notices
  // themselves need a network read and are only fetched when a pair uses them
  const noticeBanks: McpLiveNoticesOutput["banks"] = noticeBankLinks;
  const options: PickerBankOption[] = listed.banks.map((bank) => {
    const coverage: PairProduct[] = [];
    if (bank.coverage.savings === "decoded") coverage.push("savingsAccounts");
    if (Object.hasOwn(noticeBanks, bank.id)) coverage.push("fixed");
    if (bank.coverage.dollarCards === "decoded")
      coverage.push("dollarCardFees");
    if (bank.coverage.mobileBanking === "decoded")
      coverage.push("mobileBankingFees");
    return {
      id: bank.id,
      name: bank.name,
      aliases: bank.aliases,
      kind: bank.kind,
      coverage,
    };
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
  const liveNoticeRes =
    showDeposits &&
    validPair.some((bank) => Object.hasOwn(noticeBanks, bank.id))
      ? await callMcpTool<McpLiveNoticesOutput>("money_get_live_notices")
      : null;
  const notices = liveNoticeRes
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

  const path = moneyPath(locale);
  const bankBase = path + "/banks";
  const feeRows = criteria
    .filter((row) => focus === "all" || row.product === focus)
    .map((row) => {
      const cells = pairDetails.map(({ bank, breakdown }) => {
        const readings = [
          ...breakdown.dollarCards.readings,
          ...breakdown.mobileBanking.readings,
        ];
        const tagged = readings.flatMap((reading) =>
          reading.charges.filter(row.match).map((fee) => ({ reading, fee })),
        );
        // Where the schedule tags no annual charge, the curated everyday
        // tariff answers with its own edition, section and source.
        const curated =
          tagged.length === 0 && row.label === "mobileAnnualFee"
            ? curatedMobileAnnual(bank.id)
            : null;
        if (!curated) return tagged;
        const { edition, section, source, mobileAnnualNpr } = curated.tariff;
        const reading: TariffReading = {
          edition,
          ...(curated.tariff.publishedOn
            ? { publishedOn: curated.tariff.publishedOn }
            : {}),
          ...(curated.tariff.checkedOn
            ? { checkedOn: curated.tariff.checkedOn }
            : {}),
          section,
          source,
          product: t(locale, "mobileBankingFees"),
          subject: "mobile-banking",
          charges: [],
          catch: { en: "", ne: "" },
        };
        return [
          {
            reading,
            fee: {
              event: {
                en: t("en", "annualFeeLabel"),
                ne: t("ne", "annualFeeLabel"),
              },
              unit: "NPR" as const,
              value: String(mobileAnnualNpr),
              annualBasis: "standard" as const,
            },
          },
        ];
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
  // Each dated source the shown fee rows rely on, once per bank
  const readingsUsed = (index: number) => {
    const seen = new Map<string, TariffReading>();
    for (const row of shownFees) {
      for (const { reading } of row.cells[index] ?? []) {
        if (!seen.has(reading.source)) seen.set(reading.source, reading);
      }
    }
    return [...seen.values()];
  };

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

  // Build visual comparison chart rows when 2 banks are selected
  const pairChartRows: PairChartRow[] = [];
  if (pairDetails.length === 2) {
    const [dA, dB] = pairDetails;
    if (showSavings) {
      const rA = dA.breakdown.savings.annualPercent;
      const rB = dB.breakdown.savings.annualPercent;
      if (rA || rB) {
        pairChartRows.push({
          id: "savings-rate",
          metric: t(locale, "yearlyRate"),
          leftValue: rA ? Number(rA) : null,
          leftDisplay: rA
            ? numberText(locale, rA, 2) + "%"
            : t(locale, "unknown"),
          rightValue: rB ? Number(rB) : null,
          rightDisplay: rB
            ? numberText(locale, rB, 2) + "%"
            : t(locale, "unknown"),
        });
      }
    }
    if (showDeposits) {
      const getFd = (d: GetBankOutput) => {
        const n = notices.find((e) => e.bank === d.bank.id);
        const r = n?.rates.find((row) => row.term === term);
        if (r) return r.rate.slice(0, -1);
        const obs = d.breakdown.fixedDeposits.observations.find(
          (row) =>
            row.status === "observed" &&
            row.annualRate &&
            (row.minimumMonths == null || term >= row.minimumMonths) &&
            (row.maximumMonths == null || term <= row.maximumMonths),
        );
        return obs?.annualRate ?? null;
      };
      const fA = getFd(dA);
      const fB = getFd(dB);
      if (fA || fB) {
        pairChartRows.push({
          id: "fd-rate",
          metric: `${t(locale, "fixed")} · ${numberText(locale, term)}${locale === "ne" ? "म" : "m"}`,
          leftValue: fA ? Number(fA) : null,
          leftDisplay: fA
            ? numberText(locale, fA, 2) + "%"
            : t(locale, "mobileFeeUnknown"),
          rightValue: fB ? Number(fB) : null,
          rightDisplay: fB
            ? numberText(locale, fB, 2) + "%"
            : t(locale, "mobileFeeUnknown"),
        });
      }
    }
    for (const row of shownFees) {
      const f0 = row.cells[0]?.[0]?.fee;
      const f1 = row.cells[1]?.[0]?.fee;
      if (
        (f0?.unit === "NPR" || f1?.unit === "NPR") &&
        (!f0 || f0.unit === "NPR") &&
        (!f1 || f1.unit === "NPR")
      ) {
        pairChartRows.push({
          id: row.label,
          metric: t(locale, row.label),
          leftValue: f0 ? Number(f0.value) : null,
          leftDisplay: f0
            ? amountText(locale, f0.value, "NPR")
            : t(locale, "mobileFeeUnknown"),
          rightValue: f1 ? Number(f1.value) : null,
          rightDisplay: f1
            ? amountText(locale, f1.value, "NPR")
            : t(locale, "mobileFeeUnknown"),
        });
      }
    }
  }

  return (
    <Editorial
      locale={locale}
      title={t(locale, "intentCompare")}
      lede={t(locale, "pairIntro")}
      activeCategory="compare"
    >
      {status.release.kind === "demo" && <DemoNotice locale={locale} />}

      <div className="quick-bank-chips">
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

      <BankPickerForm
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

      {planned.invalid && (
        <p role="alert" className="field-error">
          {t(locale, "balanceInvalid")}
        </p>
      )}
      {a && b && !validPair.length && (
        <p role="status" className="field-error">
          {t(locale, "differentBanks")}
        </p>
      )}

      {pairDetails.length === 2 && (
        <section
          className="compare-results-wrap"
          id="results"
          tabIndex={-1}
          aria-label={t(locale, "intentCompare")}
        >
          {pairChartRows.length > 0 && (
            <PairComparisonChart
              title={t(locale, "chartTitlePair")}
              leftName={pairDetails[0].bank.name}
              rightName={pairDetails[1].bank.name}
              rows={pairChartRows}
              locale={locale}
            />
          )}

          <div className="panel-card">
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
                        <a
                          href={bankBase + "/" + bank.id}
                          className="compare-th-bank"
                        >
                          <BankAvatar id={bank.id} name={bank.name} size="sm" />
                          <span>{bank.name}</span>
                        </a>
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
                          <td key={bank.id} className="tabular">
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
                            <td key={bank.id} className="tabular">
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
                          <td key={bank.id} className="tabular">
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
                          filter === "both"
                            ? "noSharedFeeRows"
                            : "noGapFeeRows",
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
                        <td key={bank.id} className="tabular">
                          {feeCell(locale, cells[index])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">{t(locale, "officialSources")}</th>
                    {pairDetails.map(({ bank, breakdown }, index) => {
                      const publisher = breakdown.officialSources.find(
                        (s) =>
                          s.kind === "rates" ||
                          s.kind === "deposits" ||
                          s.kind === "website",
                      );
                      const tariff = breakdown.officialSources.find(
                        (s) => s.kind === "tariff",
                      );
                      const used = readingsUsed(index);
                      return (
                        <td key={bank.id}>
                          {used.map((reading) => (
                            <div key={reading.source}>
                              <a href={reading.source}>
                                {reading.product} ·{" "}
                                {local(locale, reading.edition)}
                              </a>
                            </div>
                          ))}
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
                          {feeRows.length > 0 &&
                            tariff &&
                            !used.some(
                              (reading) => reading.source === tariff.url,
                            ) && (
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
          </div>
        </section>
      )}
    </Editorial>
  );
}
