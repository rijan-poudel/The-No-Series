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
type IssuanceTier = "all" | "500" | "750" | "1000+" | "other";
type FeeEvent = "issuance" | "reload" | "renewal";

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
  const [feeEvent, setFeeEvent] = useState<FeeEvent>(
    initialFee === "app" || initialFee === "branch" ? "reload" : "issuance",
  );
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const isDemo = releaseKind === "demo";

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
      };
    });
  }, [cardRows, bankNames]);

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
      if (tier === "other" && c.issuanceUnit === "NPR" && c.issuance !== null) {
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

    const feeFor = (card: CardDisplay) =>
      feeEvent === "issuance"
        ? { value: card.issuance, unit: card.issuanceUnit }
        : feeEvent === "reload"
          ? { value: card.reload, unit: card.reloadUnit }
          : { value: card.renewal, unit: card.renewalUnit };
    const unitOrder: Record<string, number> = { NPR: 0, USD: 1, percent: 2 };
    return list.slice().sort((a, b) => {
      const aFee = feeFor(a);
      const bFee = feeFor(b);
      if (aFee.value === null || aFee.unit === null) {
        return bFee.value === null || bFee.unit === null
          ? a.bank.localeCompare(b.bank)
          : 1;
      }
      if (bFee.value === null || bFee.unit === null) return -1;
      if (aFee.unit !== bFee.unit) {
        return (unitOrder[aFee.unit] ?? 3) - (unitOrder[bFee.unit] ?? 3);
      }
      if (aFee.value !== bFee.value) return aFee.value - bFee.value;
      return a.bank.localeCompare(b.bank);
    });
  }, [normalized, tier, freeReloadOnly, freeRenewalOnly, query, feeEvent]);

  const visible =
    showAll || query.trim().length > 0
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  const feeGroups = useMemo(() => {
    const groups = new Map<
      string,
      {
        label: string;
        unit: "NPR" | "USD" | "percent" | null;
        value: number | null;
        rows: CardDisplay[];
      }
    >();
    for (const card of visible) {
      const value =
        feeEvent === "issuance"
          ? card.issuance
          : feeEvent === "reload"
            ? card.reload
            : card.renewal;
      const unit =
        feeEvent === "issuance"
          ? card.issuanceUnit
          : feeEvent === "reload"
            ? card.reloadUnit
            : card.renewalUnit;
      const key =
        value === null || unit === null ? "no-reading" : unit + ":" + value;
      const label =
        value === null || unit === null
          ? "No fee reading"
          : value === 0 && unit !== "percent"
            ? "Free"
            : unit === "percent"
              ? numberText(value) + "%"
              : unit + " " + numberText(value, unit === "USD" ? 2 : 0);
      const group = groups.get(key) ?? { label, unit, value, rows: [] };
      group.rows.push(card);
      groups.set(key, group);
    }
    const unitOrder: Record<string, number> = { NPR: 0, USD: 1, percent: 2 };
    return [...groups.values()].sort((a, b) => {
      if (a.unit === null && b.unit === null) {
        return a.label.localeCompare(b.label);
      }
      if (a.unit === null) return 1;
      if (b.unit === null) return -1;
      if (a.unit !== b.unit) {
        return (unitOrder[a.unit] ?? 3) - (unitOrder[b.unit] ?? 3);
      }
      return (a.value ?? 0) - (b.value ?? 0);
    });
  }, [visible, feeEvent]);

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
      return "No complete estimate";
    }
    return res.incomplete
      ? `${parts.join(" + ")} (payment fee has no reading)`
      : parts.join(" + ");
  }

  const reloadsLabel = scenarioQuery.creloads ?? "4";
  const paymentsLabel = scenarioQuery.cpayments ?? "12";
  const feeEventLabel =
    feeEvent === "issuance"
      ? "Issuance"
      : feeEvent === "reload"
        ? "Reload"
        : "Renewal";

  return (
    <StitchPage
      backHref={home}
      demoBanner={isDemo ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader title="Pay in dollars" />

      <p className="st-rule-note">
        Banks are grouped by the selected fee. Payment fees can change the
        Year-1 total; open the estimate below.
      </p>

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
              placeholder="Find a bank or card..."
              aria-label="Find a bank or dollar card"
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
            <option value="other">USD / other</option>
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
            <span>Free renewal</span>
          </label>

          <div className="st-seg" role="group" aria-label="Fee type">
            {(
              [
                ["issuance", "Issuance"],
                ["reload", "Reload"],
                ["renewal", "Renewal"],
              ] as const
            ).map(([event, label]) => (
              <button
                key={event}
                type="button"
                className={`st-seg-btn${feeEvent === event ? " is-active" : ""}`}
                aria-pressed={feeEvent === event}
                onClick={() => setFeeEvent(event)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <StitchEmptyState
            title="No dollar cards match your filters"
            description="Try removing a checkbox or switching issuance tier."
          />
        ) : (
          <div>
            <h2 className="st-fee-event-title">{feeEventLabel} fees</h2>
            {feeGroups.map((group) => (
              <section
                className="st-fee-group"
                aria-label={group.label + ", " + group.rows.length + " cards"}
                key={group.label}
              >
                <h3 className="st-fee-group-title">
                  {group.label}
                  <span>
                    {group.rows.length}{" "}
                    {group.rows.length === 1 ? "card" : "cards"}
                  </span>
                </h3>
                {group.rows.map((c) => (
                  <div className="st-row st-cols-card-bank" key={c.id}>
                    <div className="st-row-bank-cell">
                      <div className="st-row-bank-main">
                        <BankMonogram id={c.id} name={c.bank} tone="blue" />
                        <div className="st-row-bank-copy">
                          <Link
                            href={`${home}/banks/${c.id}`}
                            className="st-row-bank-link"
                          >
                            {c.bank}
                          </Link>
                          <span className="st-row-sub">{c.cardName}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            ))}
          </div>
        )}

        <div className="st-dir-bar-foot">
          <span>
            Showing {visible.length} of {filtered.length} decoded schedules
          </span>
          <Link href={`${home}/branches`} className="st-link-blue">
            Check bank coverage areas
          </Link>
          {query.trim().length === 0 && filtered.length > DEFAULT_VISIBLE && (
            <StitchButton
              type="button"
              variant="subtle"
              size="sm"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Show fewer" : `Show all ${filtered.length}`}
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
