"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { CardScenarioResult } from "../domain/card-scenario";
import type { Release } from "../domain/model";
import type { editorialPicks } from "../domain/picks";
import { BankMonogram } from "./bank-avatar";
import type { CardCompareRow } from "./compare-rows";
import { amountText, moneyPath, numberText } from "./copy";
import {
  EditorialHeader,
  StitchButton,
  StitchDemoBanner,
  StitchEmptyState,
  StitchPage,
} from "./stitch-primitives";

type CardPickRow = ReturnType<typeof editorialPicks>["rows"][number];
type SortMode = "total" | "issuance" | "reload";
type IssuanceTier = "all" | "500" | "750" | "1000+" | "other";

const DEFAULT_VISIBLE = 12;

export function DollarCardsView({
  initialFee,
  releaseKind,
  cardRows,
  scenarioQuery,
  scenarioResults,
  bankNames,
}: {
  initialFee: "issuance" | "app" | "branch";
  initialForm: "virtual" | "physical";
  releaseKind: Release["kind"];
  verifiedRows: CardPickRow[];
  leaderIds: string[];
  cardRows: CardCompareRow[];
  scenarioQuery: {
    cform?: string;
    cchannel?: string;
    creloads?: string;
    cpayments?: string;
    cavg?: string;
    valid: boolean;
  };
  scenarioResults: CardScenarioResult[];
  bankNames: Record<string, string>;
}) {
  const [tier, setTier] = useState<IssuanceTier>("all");
  const [freeReloadOnly, setFreeReloadOnly] = useState(false);
  const [freeRenewalOnly, setFreeRenewalOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>(
    initialFee === "app" || initialFee === "branch" ? "reload" : "issuance",
  );
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const isDemo = releaseKind === "demo";

  const scenarioTotalByBank = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const res of scenarioResults) {
      if (!res.incomplete && res.totalNpr !== null && (res.totalUsd === null || res.totalUsd === 0)) {
        map.set(res.tariff.bankId, res.totalNpr);
      }
    }
    return map;
  }, [scenarioResults]);

  type CardDisplay = {
    id: string;
    bank: string;
    cardName: string;
    issuance: number | null;
    issuanceUnit: "NPR" | "USD" | null;
    reload: number | null;
    reloadUnit: "NPR" | "USD" | "percent" | null;
    renewal: number | null;
    renewalUnit: "NPR" | "USD" | null;
    estYear1Npr: number | null;
  };

  const normalized: CardDisplay[] = useMemo(() => {
    return cardRows.map((row) => {
      const reading = row.readings[0];
      const charges = reading?.charges ?? [];
      const issuanceCharge =
        charges.find(
          (c) => c.cardFee?.event === "issuance" && c.unit === "NPR",
        ) ?? charges.find((c) => c.cardFee?.event === "issuance");
      const reloadCharge =
        charges.find(
          (c) => c.cardFee?.event === "reload" && c.unit === "NPR",
        ) ?? charges.find((c) => c.cardFee?.event === "reload");
      const renewalCharge =
        charges.find(
          (c) => c.cardFee?.event === "renewal" && c.unit === "NPR",
        ) ?? charges.find((c) => c.cardFee?.event === "renewal");

      return {
        id: row.id,
        bank: bankNames[row.id] ?? row.name,
        cardName: reading?.product ?? "USD Prepaid Card",
        issuance: issuanceCharge ? Number(issuanceCharge.value) : null,
        issuanceUnit:
          issuanceCharge?.unit === "NPR" || issuanceCharge?.unit === "USD"
            ? issuanceCharge.unit
            : null,
        reload: reloadCharge ? Number(reloadCharge.value) : null,
        reloadUnit:
          reloadCharge?.unit === "NPR" ||
          reloadCharge?.unit === "USD" ||
          reloadCharge?.unit === "percent"
            ? reloadCharge.unit
            : null,
        renewal: renewalCharge ? Number(renewalCharge.value) : null,
        renewalUnit:
          renewalCharge?.unit === "NPR" || renewalCharge?.unit === "USD"
            ? renewalCharge.unit
            : null,
        estYear1Npr: scenarioTotalByBank.get(row.id) ?? null,
      };
    });
  }, [cardRows, bankNames, scenarioTotalByBank]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = normalized.filter((c) => {
      if (freeReloadOnly && c.reload !== 0) return false;
      if (freeRenewalOnly && c.renewal !== 0) return false;
      if (tier === "500" && !(c.issuanceUnit === "NPR" && c.issuance === 500)) {
        return false;
      }
      if (tier === "750" && !(c.issuanceUnit === "NPR" && c.issuance === 750)) {
        return false;
      }
      if (
        tier === "1000+" &&
        !(c.issuanceUnit === "NPR" && c.issuance !== null && c.issuance >= 1000)
      ) {
        return false;
      }
      if (
        tier === "other" &&
        c.issuanceUnit === "NPR" &&
        c.issuance !== null
      ) {
        return false;
      }
      if (
        q &&
        !c.bank.toLowerCase().includes(q) &&
        !c.cardName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      if (sortBy === "total") {
        if (a.estYear1Npr !== null && b.estYear1Npr !== null) {
          if (a.estYear1Npr !== b.estYear1Npr) {
            return a.estYear1Npr - b.estYear1Npr;
          }
        } else if (a.estYear1Npr !== null) {
          return -1;
        } else if (b.estYear1Npr !== null) {
          return 1;
        }
      }
      const aVal = sortBy === "reload" ? a.reload : a.issuance;
      const bVal = sortBy === "reload" ? b.reload : b.issuance;
      const aUnit = sortBy === "reload" ? a.reloadUnit : a.issuanceUnit;
      const bUnit = sortBy === "reload" ? b.reloadUnit : b.issuanceUnit;
      // Never mix USD and NPR when ranking
      const aRankable = aVal !== null && aUnit === "NPR";
      const bRankable = bVal !== null && bUnit === "NPR";
      if (aRankable && bRankable) {
        if (aVal !== bVal) return aVal - bVal;
      } else if (aRankable) {
        return -1;
      } else if (bRankable) {
        return 1;
      }
      return a.bank.localeCompare(b.bank);
    });
  }, [normalized, tier, freeReloadOnly, freeRenewalOnly, query, sortBy]);

  const top3 = useMemo(() => {
    return normalized
      .filter((c) => c.issuance !== null && c.issuanceUnit === "NPR")
      .sort((a, b) => (a.issuance as number) - (b.issuance as number))
      .slice(0, 3);
  }, [normalized]);

  const visible =
    showAll || query.trim().length > 0
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  const fmtCell = (
    val: number | null,
    unit: "NPR" | "USD" | "percent" | null,
    tone: "default" | "issuance" = "default",
  ) => {
    if (val === null || unit === null) {
      return <span className="st-val-muted">—</span>;
    }
    if (val === 0 && unit !== "percent") {
      return <span className="st-val-mint">Free</span>;
    }
    if (unit === "percent") return <span>{numberText(val)}%</span>;
    if (unit === "USD") return <span>USD {numberText(val, 2)}</span>;
    if (tone === "issuance") {
      return (
        <span className={val >= 1000 ? "st-val-tangerine" : "st-val-blue"}>
          {numberText(val)}
        </span>
      );
    }
    return <span>{numberText(val)}</span>;
  };

  // Group Year-1 estimates strictly by currency regime — never rank USD-only
  // schedules at "0 NPR" ahead of NPR-denominated cards.
  const scenarioGroups = useMemo(() => {
    const nprOnly: CardScenarioResult[] = [];
    const usdOnly: CardScenarioResult[] = [];
    const mixed: CardScenarioResult[] = [];
    const partial: CardScenarioResult[] = [];

    for (const res of scenarioResults) {
      const hasNpr = res.totalNpr !== null && res.totalNpr > 0;
      const hasUsd = res.totalUsd !== null && res.totalUsd > 0;
      if (res.incomplete) {
        partial.push(res);
      } else if (hasNpr && hasUsd) {
        mixed.push(res);
      } else if (hasUsd) {
        usdOnly.push(res);
      } else {
        nprOnly.push(res);
      }
    }

    nprOnly.sort((a, b) => (a.totalNpr ?? 0) - (b.totalNpr ?? 0));
    usdOnly.sort((a, b) => (a.totalUsd ?? 0) - (b.totalUsd ?? 0));
    mixed.sort((a, b) => (a.totalNpr ?? 0) - (b.totalNpr ?? 0));
    partial.sort((a, b) => {
      if (a.totalNpr !== null && b.totalNpr !== null) {
        return a.totalNpr - b.totalNpr;
      }
      if (a.totalNpr !== null) return -1;
      if (b.totalNpr !== null) return 1;
      return a.tariff.bankId.localeCompare(b.tariff.bankId);
    });

    return [
      { key: "npr", label: "NPR only (ranked)", rows: nprOnly },
      { key: "usd", label: "USD only (ranked separately)", rows: usdOnly },
      { key: "mixed", label: "Mixed NPR + USD (unranked)", rows: mixed },
      {
        key: "partial",
        label: "Partial schedules (known NPR subtotal)",
        rows: partial,
      },
    ].filter((g) => g.rows.length > 0);
  }, [scenarioResults]);

  function formatScenarioPair(res: CardScenarioResult) {
    const parts: string[] = [];
    if (res.totalNpr !== null && res.totalNpr > 0) {
      parts.push(amountText(String(res.totalNpr), "NPR"));
    }
    if (res.totalUsd !== null && res.totalUsd > 0) {
      parts.push(amountText(String(res.totalUsd), "USD"));
    }
    if (!parts.length) {
      if (res.totalNpr === 0) return amountText("0", "NPR");
      if (res.totalUsd === 0) return amountText("0", "USD");
      return "Unconfirmed";
    }
    return res.incomplete
      ? `${parts.join(" + ")} (payment fee unconfirmed)`
      : parts.join(" + ");
  }

  const reloadsLabel = scenarioQuery.creloads ?? "4";
  const paymentsLabel = scenarioQuery.cpayments ?? "12";

  return (
    <StitchPage
      backHref={home}
      demoBanner={isDemo ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader
        title="Pay in dollars"
        meta={`${normalized.length} decoded commercial bank schedules`}
        right={
          <p className="st-rule-note">NRB cap: USD 500/yr · 4-yr validity</p>
        }
      />

      {top3.length > 0 && (
        <section
          aria-label="Lowest NPR issuance fees"
          className="st-top3-strip"
        >
          {top3.map((c) => (
            <Link
              key={c.id}
              href={`${home}/banks/${c.id}`}
              className="st-top3-cell"
            >
              <div className="st-top3-left">
                <BankMonogram id={c.id} name={c.bank} tone="mint" />
                <div className="st-top3-copy">
                  <p className="st-top3-name">{c.bank}</p>
                  <p className="st-top3-sub">
                    {c.cardName}
                    {c.reload === 0 ? " · Free reload" : ""}
                  </p>
                </div>
              </div>
              <span
                className={`st-top3-val${c.issuance === 0 ? " st-top3-val-mint" : ""}`}
              >
                {c.issuance === 0 ? "Free" : numberText(c.issuance!)}
              </span>
            </Link>
          ))}
        </section>
      )}

      <section aria-label="Dollar card directory" className="st-dir-surface">
        <div className="st-toolbar">
          <div className="st-search-wrap">
            <span className="st-search-icon" aria-hidden="true">
              <Search size={15} />
            </span>
            <input
              type="search"
              className="st-search-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search banks or card names..."
              aria-label="Search dollar cards"
            />
          </div>

          <select
            className="st-select"
            aria-label="Issuance fee tier"
            value={tier}
            onChange={(e) => {
              setTier(e.target.value as IssuanceTier);
              setShowAll(false);
            }}
          >
            <option value="all">All {normalized.length}</option>
            <option value="500">NPR 500</option>
            <option value="750">NPR 750</option>
            <option value="1000+">NPR 1,000+</option>
            <option value="other">USD / unconfirmed</option>
          </select>

          <label
            className={`st-check-pill${freeReloadOnly ? " is-checked" : ""}`}
          >
            <input
              type="checkbox"
              checked={freeReloadOnly}
              onChange={(e) => {
                setFreeReloadOnly(e.target.checked);
                setShowAll(false);
              }}
            />
            <span>Free reload</span>
          </label>

          <label
            className={`st-check-pill${freeRenewalOnly ? " is-checked" : ""}`}
          >
            <input
              type="checkbox"
              checked={freeRenewalOnly}
              onChange={(e) => {
                setFreeRenewalOnly(e.target.checked);
                setShowAll(false);
              }}
            />
            <span>Free annual</span>
          </label>

          <select
            className="st-select"
            aria-label="Sort cards"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
          >
            <option value="total">Lowest total cost</option>
            <option value="issuance">Lowest issuance</option>
            <option value="reload">Lowest reload</option>
          </select>
        </div>

        <div className="st-col-head st-cols-card" aria-hidden="true">
          <span>Bank &amp; card</span>
          <span>Issuance (NPR)</span>
          <span>Reload</span>
          <span className="st-text-right">Annual / renewal</span>
        </div>

        {visible.length === 0 ? (
          <StitchEmptyState
            title="No dollar cards match your filters"
            description="Try removing a checkbox or switching issuance tier."
          />
        ) : (
          <div>
            {visible.map((c) => (
              <div className="st-row st-cols-card" key={c.id}>
                <div className="st-row-bank-cell">
                  <div className="st-row-bank-main">
                    <BankMonogram
                      id={c.id}
                      name={c.bank}
                      tone={
                        c.issuanceUnit === "NPR" &&
                        c.issuance !== null &&
                        c.issuance <= 500
                          ? "mint"
                          : c.issuanceUnit === "NPR" &&
                              c.issuance !== null &&
                              c.issuance >= 1000
                            ? "tangerine"
                            : "blue"
                      }
                    />
                    <div className="st-row-bank-copy">
                      <Link
                        href={`${home}/banks/${c.id}`}
                        className="st-row-bank-link"
                      >
                        {c.bank}
                      </Link>
                      <span className="st-row-sub">
                        {c.cardName}
                        {sortBy === "total" && c.estYear1Npr !== null
                          ? ` · Est. Yr 1: ${amountText(String(c.estYear1Npr), "NPR")}`
                          : ""}
                      </span>
                    </div>
                  </div>
                  <span className="st-row-mobile-val">
                    {c.issuance !== null && c.issuanceUnit === "NPR"
                      ? c.issuance === 0
                        ? "Free"
                        : `NPR ${numberText(c.issuance)}`
                      : c.issuance !== null && c.issuanceUnit === "USD"
                        ? `USD ${numberText(c.issuance, 2)}`
                        : "—"}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Issuance</span>
                  {fmtCell(c.issuance, c.issuanceUnit, "issuance")}
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Reload</span>
                  {fmtCell(c.reload, c.reloadUnit)}
                </div>

                <div className="st-row-kv st-text-right">
                  <span className="st-row-mobile-label">Annual / renewal</span>
                  {fmtCell(c.renewal, c.renewalUnit)}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="st-dir-bar-foot">
          <span>
            Showing {visible.length} of {filtered.length} decoded schedules
          </span>
          {query.trim().length === 0 && filtered.length > DEFAULT_VISIBLE && (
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

      {scenarioGroups.length > 0 && (
        <details className="st-disclosure">
          <summary className="st-disclosure-sum">
            <span>
              Year-1 usage estimate ({reloadsLabel} reloads · {paymentsLabel}{" "}
              payments)
            </span>
            <ChevronDown
              size={18}
              className="st-disclosure-chev"
              aria-hidden="true"
            />
          </summary>
          <div className="st-disclosure-body">
            {scenarioGroups.map((group) => (
              <div key={group.key} style={{ marginTop: 14 }}>
                <p
                  className="st-card-meta"
                  style={{ fontWeight: 600, marginBottom: 4 }}
                >
                  {group.label}
                </p>
                <dl className="st-kv-list">
                  {group.rows.map((res) => (
                    <div className="st-kv-row" key={res.tariff.bankId}>
                      <dt>
                        <Link href={`${home}/banks/${res.tariff.bankId}`}>
                          {bankNames[res.tariff.bankId] ?? res.tariff.bankId}
                        </Link>
                      </dt>
                      <dd>{formatScenarioPair(res)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
            <p className="st-card-meta" style={{ marginTop: 12 }}>
              USD charges and NPR charges are never converted or merged into one
              ranking.{" "}
              <Link href={`${home}/methodology`} className="st-link-blue">
                How we compare
              </Link>
            </p>
          </div>
        </details>
      )}
    </StitchPage>
  );
}
