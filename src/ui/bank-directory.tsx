"use client";

import { Clock, CircleMinus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BankAvatar } from "./bank-avatar";
import { BankSearch, matchBanks } from "./bank-search";
import { moneyPath, numberText, t, type Locale } from "./copy";
import type { McpBankSummary } from "./mcp-types";
import { ProductMark } from "./product-mark";
import { coverageStateLabels } from "../data/coverage-labels";

type FilterKind = "all" | "commercial" | "development" | "with-data";

export function BankDirectory({
  locale,
  banks,
  initialQuery = "",
}: {
  locale: Locale;
  banks: McpBankSummary[];
  initialQuery?: string;
}) {
  const [filter, setFilter] = useState<FilterKind>("all");
  const [textFilter, setTextFilter] = useState(initialQuery);
  const base = moneyPath(locale);
  const bankBase = base + "/banks";

  const filtered = useMemo(() => {
    let rows = textFilter.trim() ? matchBanks(banks, textFilter) : banks;
    if (filter === "commercial")
      rows = rows.filter((b) => b.kind === "commercial");
    else if (filter === "development")
      rows = rows.filter((b) => b.kind === "development");
    else if (filter === "with-data")
      rows = rows.filter(
        (b) =>
          b.completeness.decodedProducts + b.completeness.observedProducts > 0,
      );
    return rows;
  }, [banks, filter, textFilter]);

  const counts = useMemo(
    () => ({
      all: banks.length,
      commercial: banks.filter((b) => b.kind === "commercial").length,
      development: banks.filter((b) => b.kind === "development").length,
      "with-data": banks.filter(
        (b) =>
          b.completeness.decodedProducts + b.completeness.observedProducts > 0,
      ).length,
    }),
    [banks],
  );

  const filterOptions: { key: FilterKind; label: string }[] = [
    { key: "all", label: t(locale, "allFilter") },
    { key: "commercial", label: t(locale, "commercialFilter") },
    { key: "development", label: t(locale, "developmentFilter") },
    { key: "with-data", label: t(locale, "withDataFilter") },
  ];

  return (
    <div className="page-stack">
      <div className="directory-toolbar">
        <BankSearch
          locale={locale}
          banks={banks}
          query={initialQuery}
          onQuery={setTextFilter}
        />
        <div
          className="filter-chips"
          role="group"
          aria-label={t(locale, "chooseBank")}
        >
          {filterOptions.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className="filter-chip"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              <span>{label}</span>
              <span className="tabular">{numberText(locale, counts[key])}</span>
            </button>
          ))}
        </div>
        <p className="visually-hidden" role="status">
          {numberText(locale, filtered.length)} {t(locale, "showingBanks")}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card">
          <p>{t(locale, "noBankMatch")}</p>
        </div>
      ) : (
        <div className="bank-cards-grid">
          {filtered.map((bank) => (
            <article className="bank-card" key={bank.id}>
              <div className="bank-card-head">
                <BankAvatar id={bank.id} name={bank.name} size="md" />
                <div>
                  <h2>
                    <Link href={bankBase + "/" + bank.id}>{bank.name}</Link>
                  </h2>
                  <p className="bank-card-sub">
                    {bank.office[locale]} ·{" "}
                    {numberText(locale, bank.coverage.branches)}{" "}
                    {t(locale, "branchesLabel")}
                  </p>
                </div>
              </div>
              <div className="bank-card-statuses">
                {(
                  [
                    [
                      "savings",
                      "passbook",
                      "savingsAccounts",
                      "savings-breakdown",
                    ],
                    ["fixedDeposits", "certificate", "fixed", "fd-breakdown"],
                    ["dollarCards", "card", "dollarCardFees", "card-breakdown"],
                    [
                      "mobileBanking",
                      "receipt",
                      "mobileBankingFees",
                      "mobile-breakdown",
                    ],
                  ] as const
                ).map(([key, kind, label, anchor]) => {
                  const state = bank.coverage[key];
                  const description =
                    t(locale, label) +
                    " · " +
                    coverageStateLabels[state][locale];
                  return (
                    <Link
                      href={bankBase + "/" + bank.id + "#" + anchor}
                      key={key}
                      className={"availability " + state}
                      title={description}
                      aria-label={description}
                    >
                      <ProductMark kind={kind} />
                      {state === "observed" ? (
                        <Clock className="state-mark" aria-hidden />
                      ) : state !== "decoded" && state !== "listed" ? (
                        <CircleMinus className="state-mark" aria-hidden />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
              <div className="bank-card-foot">
                <Link href={base + "/compare?a=" + bank.id}>
                  {t(locale, "intentCompare")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
