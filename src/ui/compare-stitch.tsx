"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { amountText, moneyPath, numberText, t } from "./copy";
import { StitchBackRow } from "./shell";

export type CompareBankData = {
  id: string;
  name: string;
  kind: "commercial" | "development";
  office: string;
  area: string;
  officialUrl: string | null;
  fd12: number | null;
  fd12Label: string | null;
  sav: number | null;
  savAccount: string | null;
  savMinNpr: string | null;
  savBalanceStatus: "fits" | "short" | "unknown" | null;
  usdIssuance: number | null;
  usdIssuanceUnit: "NPR" | "USD" | null;
  usdReload: number | null;
  usdReloadUnit: "NPR" | "USD" | "percent" | null;
  usdRenewal: number | null;
  usdRenewalUnit: "NPR" | "USD" | null;
  mobileYr: number | null;
  mobileSignup: number | null;
  pinReset: number | null;
  pinResetChannel: string | null;
  pinResetEntries: { event: string; value: number; channel: string }[];
  sources: { label: string; url: string }[];
};

export function CompareBanksStitch({
  banks,
  leftId,
  rightId,
  isDemo,
  focusProduct,
  feesFilter,
  directCompareUrl,
}: {
  banks: CompareBankData[];
  leftId: string;
  rightId: string;
  isDemo: boolean;
  focusProduct?: string;
  feesFilter?: string;
  directCompareUrl?: string;
}) {
  const router = useRouter();
  const home = moneyPath();
  const a = banks.find((b) => b.id === leftId) ?? banks[0];
  const b =
    banks.find((x) => x.id === rightId && x.id !== a?.id) ??
    banks.find((x) => x.id !== a?.id) ??
    banks[1];

  function updatePair(nextA: string, nextB: string) {
    if (!nextA || !nextB || nextA === nextB) return;
    router.push(
      `${home}/compare?a=${encodeURIComponent(nextA)}&b=${encodeURIComponent(nextB)}`,
    );
  }

  function swap() {
    if (a && b) updatePair(b.id, a.id);
  }

  const missing = "Unconfirmed";

  type MatrixRow = {
    label: string;
    va: string;
    vb: string;
    missA: boolean;
    missB: boolean;
    winA: boolean;
    winB: boolean;
  };

  const rows: MatrixRow[] = [];
  if (a && b) {
    rows.push({
      label: "12m Fixed Deposit",
      va: a.fd12 !== null ? `${numberText(a.fd12, 2)}%` : missing,
      vb: b.fd12 !== null ? `${numberText(b.fd12, 2)}%` : missing,
      missA: a.fd12 === null,
      missB: b.fd12 === null,
      winA: a.fd12 !== null && b.fd12 !== null && a.fd12 > b.fd12,
      winB: a.fd12 !== null && b.fd12 !== null && b.fd12 > a.fd12,
    });

    rows.push({
      label: "Savings Account",
      va: a.sav !== null ? `${numberText(a.sav, 2)}%` : missing,
      vb: b.sav !== null ? `${numberText(b.sav, 2)}%` : missing,
      missA: a.sav === null,
      missB: b.sav === null,
      winA: a.sav !== null && b.sav !== null && a.sav > b.sav,
      winB: a.sav !== null && b.sav !== null && b.sav > a.sav,
    });

    const fmtCard = (
      val: number | null,
      unit: "NPR" | "USD" | "percent" | null,
    ) => {
      if (val === null || unit === null) return missing;
      if (val === 0 && unit !== "percent") return "Free";
      if (unit === "percent") return `${numberText(val)}%`;
      if (unit === "USD") return `USD ${numberText(val, 2)}`;
      return `NPR ${numberText(val)}`;
    };

    const issueSame =
      a.usdIssuance !== null &&
      b.usdIssuance !== null &&
      a.usdIssuanceUnit !== null &&
      a.usdIssuanceUnit === b.usdIssuanceUnit;
    rows.push({
      label: "USD Card Issuance",
      va: fmtCard(a.usdIssuance, a.usdIssuanceUnit),
      vb: fmtCard(b.usdIssuance, b.usdIssuanceUnit),
      missA: a.usdIssuance === null,
      missB: b.usdIssuance === null,
      winA: issueSame && (a.usdIssuance as number) < (b.usdIssuance as number),
      winB: issueSame && (b.usdIssuance as number) < (a.usdIssuance as number),
    });

    const reloadSame =
      a.usdReload !== null &&
      b.usdReload !== null &&
      a.usdReloadUnit !== null &&
      a.usdReloadUnit === b.usdReloadUnit;
    rows.push({
      label: "USD Card Reload",
      va: fmtCard(a.usdReload, a.usdReloadUnit),
      vb: fmtCard(b.usdReload, b.usdReloadUnit),
      missA: a.usdReload === null,
      missB: b.usdReload === null,
      winA: reloadSame && (a.usdReload as number) < (b.usdReload as number),
      winB: reloadSame && (b.usdReload as number) < (a.usdReload as number),
    });

    const renewSame =
      a.usdRenewal !== null &&
      b.usdRenewal !== null &&
      a.usdRenewalUnit !== null &&
      a.usdRenewalUnit === b.usdRenewalUnit;
    rows.push({
      label: "USD Card Renewal",
      va: fmtCard(a.usdRenewal, a.usdRenewalUnit),
      vb: fmtCard(b.usdRenewal, b.usdRenewalUnit),
      missA: a.usdRenewal === null,
      missB: b.usdRenewal === null,
      winA: renewSame && (a.usdRenewal as number) < (b.usdRenewal as number),
      winB: renewSame && (b.usdRenewal as number) < (a.usdRenewal as number),
    });

    const fmtNpr = (val: number | null) => {
      if (val === null) return missing;
      if (val === 0) return "Free";
      return `NPR ${numberText(val)}`;
    };

    rows.push({
      label: "Mobile Banking / yr",
      va: fmtNpr(a.mobileYr),
      vb: fmtNpr(b.mobileYr),
      missA: a.mobileYr === null,
      missB: b.mobileYr === null,
      winA: a.mobileYr !== null && b.mobileYr !== null && a.mobileYr < b.mobileYr,
      winB: a.mobileYr !== null && b.mobileYr !== null && b.mobileYr < a.mobileYr,
    });

    rows.push({
      label: "Mobile Sign-up",
      va: fmtNpr(a.mobileSignup),
      vb: fmtNpr(b.mobileSignup),
      missA: a.mobileSignup === null,
      missB: b.mobileSignup === null,
      winA:
        a.mobileSignup !== null &&
        b.mobileSignup !== null &&
        a.mobileSignup < b.mobileSignup,
      winB:
        a.mobileSignup !== null &&
        b.mobileSignup !== null &&
        b.mobileSignup < a.mobileSignup,
    });

    const pinComparable =
      a.pinReset !== null &&
      b.pinReset !== null &&
      a.pinResetChannel === b.pinResetChannel;
    rows.push({
      label: "PIN Reset",
      va: fmtNpr(a.pinReset),
      vb: fmtNpr(b.pinReset),
      missA: a.pinReset === null,
      missB: b.pinReset === null,
      winA: pinComparable && (a.pinReset as number) < (b.pinReset as number),
      winB: pinComparable && (b.pinReset as number) < (a.pinReset as number),
    });
  }

  const scoreA = rows.filter((r) => r.winA).length;
  const scoreB = rows.filter((r) => r.winB).length;

  return (
    <div className="st-page st-page-narrow">
      <StitchBackRow />

      <section aria-labelledby="compare-heading" className="st-compare-head">
        <h1 id="compare-heading">Compare any 2 banks</h1>

        <div className="st-duel-bar">
          <select
            aria-label="First bank"
            className="st-duel-select-box"
            value={a?.id ?? ""}
            onChange={(e) => updatePair(e.target.value, b?.id ?? "")}
          >
            {banks.map((item) => (
              <option key={item.id} value={item.id} disabled={item.id === b?.id}>
                {item.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={swap}
            aria-label="Swap banks"
            className="st-duel-bar-vs"
          >
            vs
          </button>

          <select
            aria-label="Second bank"
            className="st-duel-select-box"
            value={b?.id ?? ""}
            onChange={(e) => updatePair(a?.id ?? "", e.target.value)}
          >
            {banks.map((item) => (
              <option key={item.id} value={item.id} disabled={item.id === a?.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {isDemo && (
        <div className="st-demo-banner">
          <span>
            Demo mode is active. This matrix shows real captured bank schedules
            and observed rates; unconfirmed cells are never guessed.
          </span>
        </div>
      )}

      <section aria-label="Comparison metrics" className="st-matrix-card">
        <div className="st-matrix-summary">
          <span
            style={{
              textAlign: "left",
              color: scoreA > scoreB ? "var(--mint-ink)" : "var(--ink-muted)",
            }}
          >
            {scoreA} {scoreA === 1 ? "win" : "wins"}
          </span>
          <span style={{ textAlign: "center", color: "var(--ink-muted)" }}>
            Winner in green
          </span>
          <span
            style={{
              textAlign: "right",
              color: scoreB > scoreA ? "var(--mint-ink)" : "var(--ink-muted)",
            }}
          >
            {scoreB} {scoreB === 1 ? "win" : "wins"}
          </span>
        </div>

        {rows.map((r) => (
          <div className="st-matrix-row" key={r.label}>
            <div className="st-matrix-left">
              <span
                className={`st-matrix-val ${r.winA ? "st-matrix-val-win" : ""} ${r.missA ? "st-matrix-val-missing" : ""}`}
              >
                {r.va}
              </span>
            </div>
            <div className="st-matrix-label">{r.label}</div>
            <div className="st-matrix-right">
              <span
                className={`st-matrix-val ${r.winB ? "st-matrix-val-win" : ""} ${r.missB ? "st-matrix-val-missing" : ""}`}
              >
                {r.vb}
              </span>
            </div>
          </div>
        ))}
      </section>

      {a && b && (
        <div className="st-disclosure-stack">
          <details
            className="st-disclosure-card"
            id="results"
            open={Boolean(focusProduct || directCompareUrl)}
          >
            <summary className="st-disclosure-summary">
              <span>Detailed table, sources &amp; full bank profiles</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="st-disclosure-body">
              <div style={{ overflowX: "auto", marginBottom: 20 }}>
                <table
                  className="mobile-fee-table"
                  aria-label="Compare banks"
                  style={{ width: "100%" }}
                >
                  <thead>
                    <tr>
                      <th>Criteria</th>
                      <th>{a.name}</th>
                      <th>{b.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {focusProduct === "savingsAccounts" ? (
                      <>
                        <tr>
                          <td>Savings account</td>
                          <td>
                            {a.savAccount ?? missing}
                            {a.sav !== null ? ` · ${numberText(a.sav, 2)}%` : ""}
                          </td>
                          <td>
                            {b.savAccount ?? missing}
                            {b.sav !== null ? ` · ${numberText(b.sav, 2)}%` : ""}
                          </td>
                        </tr>
                        <tr>
                          <td>Minimum balance check</td>
                          <td>
                            {a.savBalanceStatus === "fits"
                              ? "Meets the listed minimum"
                              : a.savBalanceStatus === "short"
                                ? "Below the listed minimum"
                                : "Minimum unconfirmed"}
                          </td>
                          <td>
                            {b.savBalanceStatus === "fits"
                              ? "Meets the listed minimum"
                              : b.savBalanceStatus === "short"
                                ? "Below the listed minimum"
                                : "Minimum unconfirmed"}
                          </td>
                        </tr>
                      </>
                    ) : focusProduct === "fixed" ? (
                      <tr>
                        <td>Fixed deposit rate</td>
                        <td>
                          {a.fd12 !== null ? `${numberText(a.fd12, 2)}%` : missing}
                        </td>
                        <td>
                          {b.fd12 !== null ? `${numberText(b.fd12, 2)}%` : missing}
                        </td>
                      </tr>
                    ) : (
                      (() => {
                        const scoped = rows.filter((r) => {
                          if (focusProduct === "dollarCardFees") {
                            return r.label.includes("USD");
                          }
                          if (focusProduct === "mobileBankingFees") {
                            return (
                              r.label.includes("Mobile") ||
                              r.label.includes("PIN")
                            );
                          }
                          return true;
                        });
                        const filteredRows =
                          feesFilter === "both"
                            ? scoped.filter((r) => !r.missA && !r.missB)
                            : feesFilter === "gaps" || feesFilter === "missing"
                              ? scoped.filter((r) => r.missA || r.missB)
                              : scoped;
                        if (feesFilter === "both" && filteredRows.length === 0) {
                          return (
                            <tr>
                              <td colSpan={3}>
                                Published amounts are not available for both
                                banks.
                              </td>
                            </tr>
                          );
                        }
                        return filteredRows.map((r) => (
                          <tr key={r.label}>
                            <td>{r.label}</td>
                            <td>
                              {r.label === "PIN Reset" &&
                              a.pinResetEntries.length > 0 ? (
                                <div style={{ display: "grid", gap: 4 }}>
                                  {a.pinResetEntries.map((entry) => (
                                    <span key={entry.event}>
                                      {entry.event}:{" "}
                                      {entry.value === 0
                                        ? "Free"
                                        : amountText(
                                            String(entry.value),
                                            "NPR",
                                          )}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                r.va
                              )}
                            </td>
                            <td>
                              {r.label === "PIN Reset" &&
                              b.pinResetEntries.length > 0 ? (
                                <div style={{ display: "grid", gap: 4 }}>
                                  {b.pinResetEntries.map((entry) => (
                                    <span key={entry.event}>
                                      {entry.event}:{" "}
                                      {entry.value === 0
                                        ? "Free"
                                        : amountText(
                                            String(entry.value),
                                            "NPR",
                                          )}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                r.vb
                              )}
                            </td>
                          </tr>
                        ));
                      })()
                    )}
                    <tr>
                      <td>{t("officialSources")}</td>
                      {[a, b].map((bank) => (
                        <td key={bank.id}>
                          <div style={{ display: "grid", gap: 4 }}>
                            {bank.sources.map((src) => (
                              <a
                                key={src.url + src.label}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer"
                                className="st-link-blue"
                              >
                                {src.label} ↗
                              </a>
                            ))}
                            {!bank.sources.length && bank.officialUrl && (
                              <a
                                href={bank.officialUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="st-link-blue"
                              >
                                {bank.officialUrl}
                              </a>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {directCompareUrl && (
                <p style={{ margin: "0 0 14px", fontSize: 13 }}>
                  <a href={directCompareUrl} className="st-link-blue">
                    Direct link to this comparison
                  </a>
                </p>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: 20,
                }}
              >
                {[a, b].map((bank) => (
                  <div key={bank.id}>
                    <h3
                      style={{
                        margin: "0 0 6px",
                        fontFamily: "var(--font-headline)",
                        fontSize: 16,
                      }}
                    >
                      <Link
                        href={`${home}/banks/${bank.id}`}
                        className="st-link-blue"
                      >
                        {bank.name}
                      </Link>
                    </h3>
                    <p
                      style={{
                        margin: "0 0 10px",
                        fontSize: 13,
                        color: "var(--ink-muted)",
                      }}
                    >
                      {bank.office} · {bank.area}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
