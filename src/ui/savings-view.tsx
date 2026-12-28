"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { minimumStatus } from "../domain/savings-balance";
import { BankMonogram } from "./bank-avatar";
import { amountText, moneyPath, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";
import {
  EditorialHeader,
  StitchButton,
  StitchCard,
  StitchDemoBanner,
  StitchEmptyState,
  StitchKvList,
  StitchLinkAction,
  StitchPage,
} from "./stitch-primitives";
import { verificationDate } from "./verification-date";

export type SavingsViewRow = {
  id: string;
  name: string;
  kind?: "commercial" | "development";
  state: string;
  account?: string;
  annualPercent?: string;
  minimumNpr: string | null;
  belowMinimumFeeNpr?: string;
  checked?: string;
  source?: string;
  minimumSource?: string;
  belowMinimumFeeSource?: string;
  minimumChecked?: string;
  belowMinimumFeeChecked?: string;
  officialRatePage?: string;
};

const DEFAULT_VISIBLE = 12;

export function SavingsView({
  rows,
  selectedBank,
  balanceText,
  normalizedBalance,
  invalidBalance,
  checkedDate,
  releaseKind,
}: {
  rows: SavingsViewRow[];
  selectedBank?: { id: string; name: string };
  balanceText: string;
  normalizedBalance?: string;
  invalidBalance: boolean;
  checkedDate: string;
  releaseKind: "public" | "demo";
}) {
  const [search, setSearch] = useState("");
  const [activeClass, setActiveClass] = useState<
    "all" | "commercial" | "development"
  >("all");
  const [zeroMinOnly, setZeroMinOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"rate" | "min" | "name">("rate");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const q = search.trim().toLowerCase();

  const decodedCount = rows.filter(
    (r) => r.state === "decoded" && r.annualPercent,
  ).length;
  const commercialCount = rows.filter((r) => r.kind === "commercial").length;
  const devCount = rows.filter((r) => r.kind === "development").length;

  const top3 = useMemo(() => {
    if (selectedBank) return [];
    return rows
      .filter(
        (r) =>
          (activeClass === "all" || r.kind === activeClass) &&
          r.state === "decoded" &&
          r.annualPercent,
      )
      .sort(
        (a, b) => Number(b.annualPercent ?? 0) - Number(a.annualPercent ?? 0),
      )
      .slice(0, 3);
  }, [rows, selectedBank, activeClass]);

  const filtered = useMemo(() => {
    const list = rows.filter((row) => {
      if (activeClass !== "all" && row.kind !== activeClass) return false;
      if (zeroMinOnly && row.minimumNpr !== "0") return false;
      if (
        q &&
        !row.name.toLowerCase().includes(q) &&
        !(row.account ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "min") {
        const aMin = a.minimumNpr !== null ? Number(a.minimumNpr) : null;
        const bMin = b.minimumNpr !== null ? Number(b.minimumNpr) : null;
        if (aMin !== null && bMin !== null) {
          if (aMin !== bMin) return aMin - bMin;
        } else if (aMin !== null) {
          return -1;
        } else if (bMin !== null) {
          return 1;
        }
      }
      const aRate =
        a.state === "decoded" && a.annualPercent
          ? Number(a.annualPercent)
          : null;
      const bRate =
        b.state === "decoded" && b.annualPercent
          ? Number(b.annualPercent)
          : null;
      if (aRate !== null && bRate !== null) {
        if (bRate !== aRate) return bRate - aRate;
      } else if (aRate !== null) {
        return -1;
      } else if (bRate !== null) {
        return 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [rows, activeClass, zeroMinOnly, q, sortBy]);

  const visible =
    showAll || q.length > 0 ? filtered : filtered.slice(0, DEFAULT_VISIBLE);

  return (
    <StitchPage
      backHref={selectedBank ? `${home}/banks/${selectedBank.id}` : home}
      demoBanner={releaseKind === "demo" ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader
        title={selectedBank ? `${selectedBank.name} savings` : "Savings accounts"}
        meta={
          selectedBank
            ? `Checked ${verificationDate(checkedDate)}`
            : `${decodedCount} decoded of ${rows.length} banks · checked ${verificationDate(checkedDate)}`
        }
        right={<p className="st-rule-note">Quarterly payout unless noted</p>}
      />

      {top3.length > 0 && (
        <section aria-label="Top 3 savings rates" className="st-top3-strip">
          {top3.map((item) => (
            <Link
              key={item.id}
              href={`${home}/banks/${item.id}`}
              className="st-top3-cell"
            >
              <div className="st-top3-left">
                <BankMonogram id={item.id} name={item.name} tone="mint" />
                <div className="st-top3-copy">
                  <p className="st-top3-name">{item.name}</p>
                  <p className="st-top3-sub">
                    {item.minimumNpr === null
                      ? "Min unconfirmed"
                      : Number(item.minimumNpr) === 0
                        ? "Min NPR 0"
                        : `Min ${amountText(item.minimumNpr)}`}{" "}
                    · {item.account ?? "Savings"}
                  </p>
                </div>
              </div>
              <span className="st-top3-val">
                {numberText(item.annualPercent!, 2)}%
              </span>
            </Link>
          ))}
        </section>
      )}

      {invalidBalance && (
        <div role="alert" className="st-notice-banner">
          {t("balanceInvalid")}
        </div>
      )}

      <section aria-label="Savings directory" className="st-dir-surface">
        <div className="st-toolbar">
          <div className="st-search-wrap">
            <span className="st-search-icon" aria-hidden="true">
              <Search size={15} />
            </span>
            <input
              type="search"
              className="st-search-input"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search banks or accounts..."
              aria-label="Search savings accounts"
            />
          </div>

          {!selectedBank && (
            <div className="st-seg" role="group" aria-label="Bank class">
              <button
                type="button"
                className={`st-seg-btn${activeClass === "all" ? " is-active" : ""}`}
                aria-pressed={activeClass === "all"}
                onClick={() => {
                  setActiveClass("all");
                  setShowAll(false);
                }}
              >
                All {rows.length}
              </button>
              <button
                type="button"
                className={`st-seg-btn${activeClass === "commercial" ? " is-active" : ""}`}
                aria-pressed={activeClass === "commercial"}
                onClick={() => {
                  setActiveClass("commercial");
                  setShowAll(false);
                }}
              >
                Commercial {commercialCount}
              </button>
              <button
                type="button"
                className={`st-seg-btn${activeClass === "development" ? " is-active" : ""}`}
                aria-pressed={activeClass === "development"}
                onClick={() => {
                  setActiveClass("development");
                  setShowAll(false);
                }}
              >
                Development {devCount}
              </button>
            </div>
          )}

          <label
            className={`st-check-pill${zeroMinOnly ? " is-checked" : ""}`}
          >
            <input
              type="checkbox"
              checked={zeroMinOnly}
              onChange={(e) => {
                setZeroMinOnly(e.target.checked);
                setShowAll(false);
              }}
            />
            <span>0 min only</span>
          </label>

          <select
            className="st-select"
            aria-label="Sort savings accounts"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="rate">Highest rate</option>
            <option value="min">Lowest min deposit</option>
            <option value="name">A – Z</option>
          </select>
        </div>

        <div className="st-col-head st-cols-sav" aria-hidden="true">
          <span>Bank &amp; account</span>
          <span>Min balance</span>
          <span>Below-min fee</span>
          <span className="st-text-right">Annual rate</span>
        </div>

        {visible.length === 0 ? (
          <StitchEmptyState
            title="No savings accounts match your filters"
            description="Try clearing your search or turning off 0 min only."
          />
        ) : (
          <div>
            {visible.map((row) => {
              const decoded = row.state === "decoded" && row.annualPercent;
              const statusKey = normalizedBalance
                ? minimumStatus(normalizedBalance, row.minimumNpr)
                : undefined;
              return (
                <div key={row.id} className="st-sav-row-wrap">
                  <div
                    className="st-row st-cols-sav"
                    style={{ borderBottom: 0 }}
                  >
                    <div className="st-row-bank-cell">
                      <div className="st-row-bank-main">
                        <BankMonogram
                          id={row.id}
                          name={row.name}
                          tone={
                            decoded
                              ? row.minimumNpr === "0"
                                ? "mint"
                                : "blue"
                              : "neutral"
                          }
                        />
                        <div className="st-row-bank-copy">
                          <Link
                            href={`${home}/banks/${row.id}`}
                            className="st-row-bank-link"
                          >
                            {row.name}
                          </Link>
                          <span className="st-row-sub">
                            {decoded ? (
                              (row.account ?? "Savings account")
                            ) : row.officialRatePage ? (
                              <>
                                {t("noSavingsReading")} ·{" "}
                                <a
                                  href={row.officialRatePage}
                                  rel="noreferrer"
                                  className="st-link-blue"
                                  style={{ fontSize: 13 }}
                                >
                                  Bank rates
                                </a>
                              </>
                            ) : (
                              t("noSavingsReading")
                            )}
                            {statusKey === "balanceFits" && (
                              <span className="st-tag st-tag-mint">
                                Meets the listed minimum
                              </span>
                            )}
                            {statusKey === "balanceShort" && (
                              <span className="st-tag st-tag-tangerine">
                                Below the listed minimum
                              </span>
                            )}
                            {statusKey === "balanceUnknown" && (
                              <span className="st-tag">
                                Minimum unconfirmed
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                      <span className="st-row-mobile-val">
                        {decoded ? `${numberText(row.annualPercent!, 2)}%` : "—"}
                      </span>
                    </div>

                    <div className="st-row-kv">
                      <span className="st-row-mobile-label">Min balance</span>
                      <span>
                        {row.minimumNpr === null
                          ? "Unconfirmed"
                          : Number(row.minimumNpr) === 0
                            ? "NPR 0"
                            : amountText(row.minimumNpr)}
                      </span>
                    </div>

                    <div className="st-row-kv">
                      <span className="st-row-mobile-label">Below-min fee</span>
                      <span>
                        {row.belowMinimumFeeNpr === undefined
                          ? "Unconfirmed"
                          : Number(row.belowMinimumFeeNpr) === 0
                            ? "Free"
                            : amountText(row.belowMinimumFeeNpr)}
                      </span>
                    </div>

                    <div className="st-only-desktop st-text-right">
                      {decoded ? (
                        <span className="st-val-blue">
                          {numberText(row.annualPercent!, 2)}%
                        </span>
                      ) : (
                        <span className="st-val-muted">Pending</span>
                      )}
                    </div>
                  </div>

                  {decoded && (
                    <details className="st-row-expand">
                      <summary>
                        <span>Sources &amp; terms</span>
                        <ChevronDown size={14} aria-hidden="true" />
                      </summary>
                      <div className="st-row-expand-body">
                        <StitchKvList
                          items={[
                            {
                              key: "checked",
                              label: t("checkedLabel"),
                              value: (
                                <>
                                  {verificationDate(row.checked ?? checkedDate)}
                                  <RecheckNote
                                    checkedOn={row.checked ?? checkedDate}
                                    kind="rate"
                                  />
                                </>
                              ),
                            },
                            {
                              key: "min",
                              label: t("savingsMinimum"),
                              value:
                                row.minimumNpr === null
                                  ? t("balanceUnknown")
                                  : Number(row.minimumNpr) === 0
                                    ? "NPR 0"
                                    : amountText(row.minimumNpr),
                            },
                            ...(row.belowMinimumFeeNpr !== undefined
                              ? [
                                  {
                                    key: "below",
                                    label: t("belowMinimumFee"),
                                    value:
                                      Number(row.belowMinimumFeeNpr) === 0
                                        ? "Free"
                                        : amountText(row.belowMinimumFeeNpr),
                                  },
                                ]
                              : []),
                          ]}
                        />
                        <div className="st-inline-links" style={{ marginTop: 10 }}>
                          {row.source && (
                            <a
                              href={row.source}
                              rel="noreferrer"
                              className="st-link-blue"
                            >
                              {t("rateNotice")}
                            </a>
                          )}
                          {row.minimumSource && (
                            <a
                              href={row.minimumSource}
                              rel="noreferrer"
                              className="st-link-blue"
                            >
                              {t("accountTerms")}
                            </a>
                          )}
                          {row.belowMinimumFeeSource && (
                            <a
                              href={row.belowMinimumFeeSource}
                              rel="noreferrer"
                              className="st-link-blue"
                            >
                              {t("belowMinimumFee")}
                            </a>
                          )}
                          <Link
                            href={`${home}/compare?a=${row.id}&product=savingsAccounts${
                              normalizedBalance
                                ? `&balance=${normalizedBalance}`
                                : ""
                            }`}
                            className="st-link-blue"
                          >
                            Compare
                          </Link>
                        </div>
                      </div>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="st-dir-bar-foot">
          <span>
            Showing {visible.length} of {filtered.length} banks
          </span>
          {q.length === 0 && filtered.length > DEFAULT_VISIBLE && (
            <StitchButton
              type="button"
              variant="subtle"
              size="sm"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Show top 12" : `Show all ${filtered.length}`}
            </StitchButton>
          )}
        </div>
      </section>

      <form
        action={`${home}/savings`}
        className="st-card"
        aria-label="Check your planned balance"
      >
        <div className="st-card-head">
          <h2>Check your balance against minimums</h2>
          <div className="st-inline-links">
            {selectedBank && (
              <input type="hidden" name="bank" value={selectedBank.id} />
            )}
            <label className="st-field" style={{ width: 180 }}>
              <span className="visually-hidden">{t("myBalance")}</span>
              <input
                name="balance"
                inputMode="decimal"
                maxLength={30}
                defaultValue={balanceText}
                placeholder="e.g. 5000"
              />
            </label>
            <StitchButton variant="primary" size="sm">
              Check minimums
            </StitchButton>
          </div>
        </div>
      </form>

      {selectedBank?.id === "nepal" && (
        <StitchCard title={t("openingDocs")}>
          <p className="st-card-lead">{t("nepalOpening")}</p>
          <div>
            <StitchLinkAction
              href="https://nepalbank.com.np/personal/products/saving-account/normal-saving-account"
              variant="subtle"
              size="sm"
              external
            >
              {t("accountRequirements")}
            </StitchLinkAction>
          </div>
        </StitchCard>
      )}
    </StitchPage>
  );
}
