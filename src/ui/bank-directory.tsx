"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, GitCompareArrows } from "lucide-react";
import { BankSearch, matchBanks } from "./bank-search";
import { moneyPath, numberText, t, type Locale } from "./copy";
import type { McpBankSummary } from "./mcp-types";
import { StatusBadge } from "./status-badge";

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
  const base = moneyPath(locale) + "/banks";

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
        <BankSearch locale={locale} banks={banks} query={initialQuery} />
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
              <span>{numberText(locale, counts[key])}</span>
            </button>
          ))}
        </div>
        <div className="panel-header-row" style={{ marginBottom: 0 }}>
          <label
            className="field"
            style={{ flex: "1 1 240px", maxWidth: "360px" }}
          >
            <span className="visually-hidden">
              {t(locale, "searchDirectory")}
            </span>
            <input
              type="text"
              value={textFilter}
              onChange={(e) => setTextFilter(e.target.value)}
              placeholder={t(locale, "searchDirectory")}
            />
          </label>
          <p className="editorial-meta">
            {numberText(locale, filtered.length)} {t(locale, "showingBanks")}
          </p>
        </div>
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
                <div>
                  <h3>
                    <Link href={base + "/" + bank.id}>{bank.name}</Link>
                  </h3>
                  <p className="bank-card-sub">
                    {bank.office[locale]} ·{" "}
                    {numberText(locale, bank.coverage.branches)}{" "}
                    {t(locale, "branchesLabel")}
                  </p>
                </div>
                <span className="status-pill">
                  {t(
                    locale,
                    bank.kind === "commercial"
                      ? "commercialFilter"
                      : "developmentFilter",
                  )}
                </span>
              </div>

              <div className="bank-card-statuses">
                <div className="bank-stat-box">
                  <span>{t(locale, "savingsNav")}</span>
                  <StatusBadge state={bank.coverage.savings} locale={locale} />
                </div>
                <div className="bank-stat-box">
                  <span>{t(locale, "fixed")}</span>
                  <StatusBadge
                    state={bank.coverage.fixedDeposits}
                    locale={locale}
                  />
                </div>
                <div className="bank-stat-box">
                  <span>{t(locale, "cards")}</span>
                  <StatusBadge
                    state={bank.coverage.dollarCards}
                    locale={locale}
                  />
                </div>
                <div className="bank-stat-box">
                  <span>{locale === "ne" ? "मोबाइल" : "Mobile banking"}</span>
                  <StatusBadge
                    state={bank.coverage.mobileBanking}
                    locale={locale}
                  />
                </div>
              </div>

              <div className="bank-card-foot">
                <Link href={base + "/" + bank.id}>
                  {t(locale, "costLedger")} <ArrowRight size={15} aria-hidden />
                </Link>
                <Link href={base + "/compare?a=" + bank.id}>
                  <GitCompareArrows size={15} aria-hidden />{" "}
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
