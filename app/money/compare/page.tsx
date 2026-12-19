import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import type { CostBreakdown } from "../../../src/data/market";
import type { TariffReading } from "../../../src/data/tariffs";
import { savingsChecked } from "../../../src/data/savings";
import { readingCheckedOn } from "../../../src/data/checked-on";
import { depositTerms } from "../../../src/domain/picks";
import { nepalDate } from "../../../src/domain/model";
import { noticeBanks as noticeBankLinks } from "../../../src/editorial/live-notices";
import {
  savingsBalance,
  minimumStatus,
} from "../../../src/domain/savings-balance";
import { BankAvatar } from "../../../src/ui/bank-avatar";
import {
  BankPickerForm,
  type PairProduct,
  type PickerBankOption,
} from "../../../src/ui/bank-picker";
import { CopyComparisonLink } from "../../../src/ui/copy-comparison-link";
import { Editorial } from "../../../src/ui/editorial";
import { pageMetadata } from "../../../src/ui/page-metadata";
import {
  PairComparisonChart,
  type PairChartRow,
} from "../../../src/ui/rate-chart";
import { DemoNotice } from "../../../src/ui/results-primitives";
import { verificationDate } from "../../../src/ui/verification-date";
import { RecheckNote } from "../../../src/ui/freshness";
import {
  t,
  local,
  amountText,
  numberText,
  type Label,
} from "../../../src/ui/copy";
import type {
  McpBankSummary,
  McpListBanksOutput,
  McpLiveNoticesOutput,
  McpStatusOutput,
} from "../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

const cardFeeEvents = ["issuance", "reload", "payment", "renewal"] as const;

type Params = Promise<{}>;

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/compare",
    title: "intentCompare",
    description: "pairIntro",
  });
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
  entries: { reading: TariffReading; fee: Charge }[],
) {
  if (!entries.length) return t("mobileFeeUnknown");
  const mixed = new Set(entries.map((entry) => entry.reading)).size > 1;
  const linked = new Set<TariffReading>();
  return entries.map(({ reading, fee }) => {
    const firstUse = !linked.has(reading);
    linked.add(reading);
    return (
      <div className="fee-cell" key={reading.product + fee.event}>
        <strong>
          {fee.unit === "percent"
            ? numberText(fee.value) + "%"
            : amountText(fee.value, fee.unit)}
        </strong>
        <span>{local(fee.event)}</span>
        {(fee.registrationBasis === "per-account" ||
          fee.annualBasis === "per-account") && (
          <small>{t("feePerAccount")}</small>
        )}
        {fee.pinResetChannel === "unspecified" && (
          <small>{t("pinResetChannelUnknown")}</small>
        )}
        {fee.cardFee?.scope && <span>{t(fee.cardFee.scope)}</span>}
        {fee.minimumUsd && (
          <span>
            {t("feeMinimum")}{" "}
            {amountText(fee.minimumUsd, "USD")}
          </span>
        )}
        {firstUse && (
          <small>
            <a
              href={reading.source}
              title={local(reading.edition)}
              aria-label={`${mixed ? reading.product + " · " : ""}${reading.section} · ${local(reading.edition)}`}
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
  const today = nepalDate(new Date());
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

  const path = "/money";
  const bankBase = path + "/banks";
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

  const pairChartRows: PairChartRow[] = [];
  if (pairDetails.length === 2) {
    const [dA, dB] = pairDetails;
    if (showSavings) {
      const rA = dA.breakdown.savings.annualPercent;
      const rB = dB.breakdown.savings.annualPercent;
      if (rA || rB) {
        pairChartRows.push({
          id: "savings-rate",
          metric: t("yearlyRate"),
          leftValue: rA ? Number(rA) : null,
          leftDisplay: rA
            ? numberText(rA, 2) + "%"
            : t("unknown"),
          rightValue: rB ? Number(rB) : null,
          rightDisplay: rB
            ? numberText(rB, 2) + "%"
            : t("unknown"),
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
          metric: `${t("fixed")} · ${numberText(term)}m`,
          leftValue: fA ? Number(fA) : null,
          leftDisplay: fA
            ? numberText(fA, 2) + "%"
            : t("mobileFeeUnknown"),
          rightValue: fB ? Number(fB) : null,
          rightDisplay: fB
            ? numberText(fB, 2) + "%"
            : t("mobileFeeUnknown"),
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
          metric: t(row.label),
          leftValue: f0 ? Number(f0.value) : null,
          leftDisplay: f0
            ? amountText(f0.value, "NPR")
            : t("mobileFeeUnknown"),
          rightValue: f1 ? Number(f1.value) : null,
          rightDisplay: f1
            ? amountText(f1.value, "NPR")
            : t("mobileFeeUnknown"),
        });
      }
    }
  }

  return (
    <Editorial
      title={t("intentCompare")}
      lede={t("pairIntro")}
      activeCategory="compare"
    >
      {status.release.kind === "demo" && <DemoNotice />}

      <div className="quick-bank-chips">
        <span className="editorial-meta">{t("quickPresets")}:</span>
        <Link href={path + "/compare?a=everest&b=nepal-sbi#results"}>
          Everest vs Nepal SBI
        </Link>
        <Link
          href={
            path + "/compare?a=nmb&b=nic-asia&product=dollarCardFees#results"
          }
        >
          NMB vs NIC Asia ({t("dollarCardFees")})
        </Link>
        <Link
          href={
            path +
            "/compare?a=nepal&b=sangrila&product=savingsAccounts&balance=1000#results"
          }
        >
          Nepal Bank vs Sangrila ({t("savingsNav")})
        </Link>
      </div>

      <BankPickerForm
        key={[focus, leftBank?.id, rightBank?.id, term, planned.text].join("/")}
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
          {t("balanceInvalid")}
        </p>
      )}
      {a && b && !validPair.length && (
        <p role="status" className="field-error">
          {t("differentBanks")}
        </p>
      )}

      {pairDetails.length === 2 && (
        <section
          className="compare-results-wrap"
          id="results"
          tabIndex={-1}
          aria-label={t("intentCompare")}
        >
          {pairChartRows.length > 0 && (
            <PairComparisonChart
              title={t("chartTitlePair")}
              leftName={pairDetails[0].bank.name}
              rightName={pairDetails[1].bank.name}
              rows={pairChartRows}
            />
          )}

          <div className="panel-card">
            {showDeposits && (
              <p className="editorial-meta">{t("noticeScope")}</p>
            )}
            {feeRows.length > 0 && (
              <nav className="fee-view" aria-label={t("filterFeeRows")}>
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
                    {t(label)} <span>{numberText(count)}</span>
                  </a>
                ))}
              </nav>
            )}
            <div className="table-scroll">
              <table className="mobile-fee-table pair-table">
                <caption>{t("intentCompare")}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t("mobileFeeBank")}</th>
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
                        {t("workingArea")}
                      </a>
                      <small>{t("registryEdition")}</small>
                    </th>
                    {pairDetails.map(({ bank }) => (
                      <td key={bank.id}>{local(bank.area)}</td>
                    ))}
                  </tr>
                  {showSavings && (
                    <>
                      <tr>
                        <th scope="row">
                          {t("savingsAccounts")}
                          <small>
                            {pairDetails[0].breakdown.savings.edition} ·{" "}
                            {verificationDate(
                              pairDetails[0].breakdown.savings.checked ??
                                savingsChecked,
                            )}
                            <RecheckNote
                              checkedOn={
                                pairDetails[0].breakdown.savings.checked ??
                                savingsChecked
                              }
                              kind="rate"
                              today={today}
                            />
                          </small>
                        </th>
                        {pairDetails.map(({ bank, breakdown }) => {
                          const s = breakdown.savings;
                          return (
                            <td key={bank.id}>
                              {s.state === "decoded" && s.account ? (
                                <a href={s.source}>{s.account}</a>
                              ) : (
                                t("noSavingsReading")
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th scope="row">{t("yearlyRate")}</th>
                        {pairDetails.map(({ bank, breakdown }) => (
                          <td key={bank.id} className="tabular">
                            {breakdown.savings.annualPercent
                              ? numberText(
                                  breakdown.savings.annualPercent,
                                  2,
                                ) + "%"
                              : t("unknown")}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <th scope="row">{t("savingsMinimum")}</th>
                        {pairDetails.map(({ bank, breakdown }) => {
                          const s = breakdown.savings;
                          return (
                            <td key={bank.id} className="tabular">
                              {s.minimumNpr == null
                                ? t("balanceUnknown")
                                : amountText(s.minimumNpr)}
                              {s.minimumSource && (
                                <small>
                                  <a href={s.minimumSource}>
                                    {t("accountTerms")}
                                    {s.minimumChecked &&
                                      " · " +
                                        verificationDate(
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
                            {t("balanceStatus")}
                            <small>{amountText(planned.amount)}</small>
                          </th>
                          {pairDetails.map(({ bank, breakdown }) => (
                            <td key={bank.id}>
                              {t(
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
                        {t("fixed")} · {numberText(term)}{" "}
                        {t("months")}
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
                                  {numberText(rate.rate.slice(0, -1))}%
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
                                  {numberText(obs.annualRate!, 2)}%
                                </strong>
                                <small>
                                  <a href={obs.source}>
                                    {obs.effectiveLabel ?? obs.checkedOn} ·{" "}
                                    {t("pendingReview")}
                                  </a>
                                </small>
                              </>
                            ) : (
                              t("mobileFeeUnknown")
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
                        {t(product)} · {t(label)}
                      </th>
                      {pairDetails.map(({ bank }, index) => (
                        <td key={bank.id} className="tabular">
                          {feeCell(cells[index])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">{t("officialSources")}</th>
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
                                {local(reading.edition)}
                              </a>
                              <RecheckNote
                                checkedOn={readingCheckedOn(reading)}
                                kind="tariff"
                                today={today}
                              />
                            </div>
                          ))}
                          {(showDeposits || showSavings || !tariff) &&
                            publisher && (
                              <a href={publisher.url}>
                                {t(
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
                                  {t("officialSchedule")}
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
              path={filterHref(filter)}
            />
          </div>
        </section>
      )}
    </Editorial>
  );
}
