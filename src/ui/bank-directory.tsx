"use client";

import { Clock, CircleMinus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BankAvatar } from "./bank-avatar";
import { BankSearch, matchBanks } from "./bank-search";
import { moneyPath, numberText, t } from "./copy";
import type { McpBankSummary } from "./mcp-types";
import { ProductMark } from "./product-mark";
import { coverageStateLabels } from "../data/coverage-labels";

type FilterKind = "all" | "commercial" | "development" | "with-data";

export function BankDirectory({
  banks,
  initialQuery = "",
}: {
  banks: McpBankSummary[];
  initialQuery?: string;
}) {
  const [filter, setFilter] = useState<FilterKind>("all");
  const [textFilter, setTextFilter] = useState(initialQuery);
  const base = moneyPath();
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
    { key: "all", label: t("allFilter") },
    { key: "commercial", label: t("commercialFilter") },
    { key: "development", label: t("developmentFilter") },
    { key: "with-data", label: t("withDataFilter") },
  ];

  return (
    <div className="page-stack">
      <div className="directory-toolbar">
        <BankSearch
          banks={banks}
          query={initialQuery}
          onQuery={setTextFilter}
        />
        <div
          className="filter-chips"
          role="group"
          aria-label={t("chooseBank")}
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
              <span className="tabular">{numberText(counts[key])}</span>
            </button>
          ))}
        </div>
        <p className="visually-hidden" role="status">
          {numberText(filtered.length)} {t("showingBanks")}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="panel-card">
          <p>{t("noBankMatch")}</p>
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
                    {bank.office} ·{" "}
                    {numberText(bank.coverage.branches)} {t("branchesLabel")}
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
                    t(label) +
                    " · " +
                    coverageStateLabels[state];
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
                  {t("intentCompare")}
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
