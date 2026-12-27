"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { amountText, moneyPath, numberText, t, type Locale } from "./copy";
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
  locale,
  banks,
  leftId,
  rightId,
  isDemo,
  focusProduct,
  feesFilter,
  balanceInput,
  directCompareUrl,
}: {
  locale: Locale;
  banks: CompareBankData[];
  leftId: string;
  rightId: string;
  isDemo: boolean;
  focusProduct?: string;
  feesFilter?: string;
  balanceInput?: string;
  termInput?: string;
  directCompareUrl?: string;
}) {
  const router = useRouter();
  const home = moneyPath(locale);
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

  const missing = locale === "ne" ? "पुष्टि बाँकी" : "Unconfirmed";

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
    // 1. 12m Fixed Deposit (higher wins)
    rows.push({
      label: locale === "ne" ? "१२म मुद्दती निक्षेप" : "12m Fixed Deposit",
      va: a.fd12 !== null ? `${numberText(locale, a.fd12, 2)}%` : missing,
      vb: b.fd12 !== null ? `${numberText(locale, b.fd12, 2)}%` : missing,
      missA: a.fd12 === null,
      missB: b.fd12 === null,
      winA: a.fd12 !== null && b.fd12 !== null && a.fd12 > b.fd12,
      winB: a.fd12 !== null && b.fd12 !== null && b.fd12 > a.fd12,
    });

    // 2. Savings Account (higher wins)
    rows.push({
      label: locale === "ne" ? "बचत खाता" : "Savings Account",
      va: a.sav !== null ? `${numberText(locale, a.sav, 2)}%` : missing,
      vb: b.sav !== null ? `${numberText(locale, b.sav, 2)}%` : missing,
      missA: a.sav === null,
      missB: b.sav === null,
      winA: a.sav !== null && b.sav !== null && a.sav > b.sav,
      winB: a.sav !== null && b.sav !== null && b.sav > a.sav,
    });

    // 3. USD Card Issuance (lower wins only when both are NPR or both USD)
    const fmtCard = (val: number | null, unit: "NPR" | "USD" | "percent" | null) => {
      if (val === null || unit === null) return missing;
      if (val === 0 && unit !== "percent")
        return locale === "ne" ? "निःशुल्क" : "Free";
      if (unit === "percent") return `${numberText(locale, val)}%`;
      if (unit === "USD") return `USD ${numberText(locale, val, 2)}`;
      return locale === "ne"
        ? `रु ${numberText(locale, val)}`
        : `NPR ${numberText(locale, val)}`;
    };
    const issueSame =
      a.usdIssuance !== null &&
      b.usdIssuance !== null &&
      a.usdIssuanceUnit !== null &&
      a.usdIssuanceUnit === b.usdIssuanceUnit;
    rows.push({
      label: locale === "ne" ? "डलर कार्ड जारी" : "USD Card Issuance",
      va: fmtCard(a.usdIssuance, a.usdIssuanceUnit),
      vb: fmtCard(b.usdIssuance, b.usdIssuanceUnit),
      missA: a.usdIssuance === null,
      missB: b.usdIssuance === null,
      winA: issueSame && (a.usdIssuance as number) < (b.usdIssuance as number),
      winB: issueSame && (b.usdIssuance as number) < (a.usdIssuance as number),
    });

    // 4. USD Card Reload (lower wins only when same unit)
    const reloadSame =
      a.usdReload !== null &&
      b.usdReload !== null &&
      a.usdReloadUnit !== null &&
      a.usdReloadUnit === b.usdReloadUnit;
    rows.push({
      label: locale === "ne" ? "डलर कार्ड रकम थप" : "USD Card Reload",
      va: fmtCard(a.usdReload, a.usdReloadUnit),
      vb: fmtCard(b.usdReload, b.usdReloadUnit),
      missA: a.usdReload === null,
      missB: b.usdReload === null,
      winA: reloadSame && (a.usdReload as number) < (b.usdReload as number),
      winB: reloadSame && (b.usdReload as number) < (a.usdReload as number),
    });

    // 4b. USD Card Renewal (real decoded renewal fee event)
    const renewSame =
      a.usdRenewal !== null &&
      b.usdRenewal !== null &&
      a.usdRenewalUnit !== null &&
      a.usdRenewalUnit === b.usdRenewalUnit;
    rows.push({
      label: locale === "ne" ? "डलर कार्ड नवीकरण" : "USD Card Renewal",
      va: fmtCard(a.usdRenewal, a.usdRenewalUnit),
      vb: fmtCard(b.usdRenewal, b.usdRenewalUnit),
      missA: a.usdRenewal === null,
      missB: b.usdRenewal === null,
      winA: renewSame && (a.usdRenewal as number) < (b.usdRenewal as number),
      winB: renewSame && (b.usdRenewal as number) < (a.usdRenewal as number),
    });
    const fmtNpr = (val: number | null) => {
      if (val === null) return missing;
      if (val === 0) return locale === "ne" ? "निःशुल्क" : "Free";
      return locale === "ne"
        ? `रु ${numberText(locale, val)}`
        : `NPR ${numberText(locale, val)}`;
    };
    rows.push({
      label: locale === "ne" ? "मोबाइल बैंकिङ / वर्ष" : "Mobile Banking / yr",
      va: fmtNpr(a.mobileYr),
      vb: fmtNpr(b.mobileYr),
      missA: a.mobileYr === null,
      missB: b.mobileYr === null,
      winA: a.mobileYr !== null && b.mobileYr !== null && a.mobileYr < b.mobileYr,
      winB: a.mobileYr !== null && b.mobileYr !== null && b.mobileYr < a.mobileYr,
    });

    // 6. Mobile Registration (lower wins)
    rows.push({
      label: locale === "ne" ? "मोबाइल दर्ता" : "Mobile Sign-up",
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

    // 7. PIN Reset (only compare winner if channels match)
    const pinComparable =
      a.pinReset !== null &&
      b.pinReset !== null &&
      a.pinResetChannel === b.pinResetChannel;
    rows.push({
      label: locale === "ne" ? "पिन रिसेट" : "PIN Reset",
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
      <StitchBackRow locale={locale} />

      {/* Heading & High-Contrast Duel Selector (Stitch CompareBanks.html) */}
      <section aria-labelledby="compare-heading" className="st-compare-head">
        <h1 id="compare-heading">
          {locale === "ne"
            ? "कुनै २ बैंक तुलना गर्नुहोस्"
            : "Compare any 2 banks"}
        </h1>

        <div className="st-duel-bar">
          <select
            aria-label={locale === "ne" ? "पहिलो बैंक" : "First bank"}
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
            aria-label={locale === "ne" ? "बैंकहरू साट्नुहोस्" : "Swap banks"}
            className="st-duel-bar-vs"
          >
            vs
          </button>

          <select
            aria-label={locale === "ne" ? "दोस्रो बैंक" : "Second bank"}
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
            {locale === "ne"
              ? "डेमो मोड सक्रिय छ। तलको तालिकाले वास्तविक संकलित बैंक शुल्क र अवलोकित दरहरू देखाउँछ।"
              : "Demo mode is active. This matrix shows real captured bank schedules and observed rates; unconfirmed cells are never guessed."}
          </span>
        </div>
      )}

      {/* Side-by-Side Winner Matrix */}
      <section
        aria-label={locale === "ne" ? "तुलना तालिका" : "Comparison metrics"}
        className="st-matrix-card"
      >
        <div className="st-matrix-summary">
          <span
            style={{
              textAlign: "left",
              color:
                scoreA > scoreB ? "var(--mint-ink)" : "var(--ink-muted)",
            }}
          >
            {locale === "ne"
              ? `${numberText(locale, scoreA)} जित`
              : `${scoreA} ${scoreA === 1 ? "win" : "wins"}`}
          </span>
          <span style={{ textAlign: "center", color: "var(--ink-muted)" }}>
            {locale === "ne" ? "उत्कृष्ट हरियोमा" : "Winner in green"}
          </span>
          <span
            style={{
              textAlign: "right",
              color:
                scoreB > scoreA ? "var(--mint-ink)" : "var(--ink-muted)",
            }}
          >
            {locale === "ne"
              ? `${numberText(locale, scoreB)} जित`
              : `${scoreB} ${scoreB === 1 ? "win" : "wins"}`}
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

      {/* Folded Evidence, Profiles & Head Office Details */}
      {a && b && (
        <div className="st-disclosure-stack">
          <details
            className="st-disclosure-card"
            id="results"
            open={Boolean(focusProduct || balanceInput)}
          >
            <summary className="st-disclosure-summary">
              <span>
                {locale === "ne"
                  ? "स्रोतहरू, मुख्य कार्यालय र बैंक प्रोफाइलहरू"
                  : "Detailed table, sources & full bank profiles"}
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="st-disclosure-body">
              <div style={{ overflowX: "auto", marginBottom: 20 }}>
                <table
                  className="mobile-fee-table"
                  aria-label={locale === "ne" ? "बैंक तुलना" : "Compare banks"}
                  style={{ width: "100%" }}
                >
                  <thead>
                    <tr>
                      <th>{locale === "ne" ? "विषय" : "Criteria"}</th>
                      <th>{a.name}</th>
                      <th>{b.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {focusProduct === "savingsAccounts" ? (
                      <>
                        <tr>
                          <td>{locale === "ne" ? "बचत खाता" : "Savings account"}</td>
                          <td>
                            {a.savAccount ?? missing}
                            {a.sav !== null ? ` · ${numberText(locale, a.sav, 2)}%` : ""}
                          </td>
                          <td>
                            {b.savAccount ?? missing}
                            {b.sav !== null ? ` · ${numberText(locale, b.sav, 2)}%` : ""}
                          </td>
                        </tr>
                        <tr>
                          <td>{locale === "ne" ? "न्यूनतम मौज्दात जाँच" : "Minimum balance check"}</td>
                          <td>
                            {a.savBalanceStatus === "fits"
                              ? locale === "ne"
                                ? "न्यूनतम मौज्दात पुग्छ"
                                : "Meets the listed minimum"
                              : a.savBalanceStatus === "short"
                                ? locale === "ne"
                                  ? "न्यूनतम मौज्दात पुग्दैन"
                                  : "Below the listed minimum"
                                : locale === "ne"
                                  ? "न्यूनतम मौज्दात पुष्टि हुन बाँकी"
                                  : "Minimum unconfirmed"}
                          </td>
                          <td>
                            {b.savBalanceStatus === "fits"
                              ? locale === "ne"
                                ? "न्यूनतम मौज्दात पुग्छ"
                                : "Meets the listed minimum"
                              : b.savBalanceStatus === "short"
                                ? locale === "ne"
                                  ? "न्यूनतम मौज्दात पुग्दैन"
                                  : "Below the listed minimum"
                                : locale === "ne"
                                  ? "न्यूनतम मौज्दात पुष्टि हुन बाँकी"
                                  : "Minimum unconfirmed"}
                          </td>
                        </tr>
                      </>
                    ) : focusProduct === "fixed" ? (
                      <tr>
                        <td>{locale === "ne" ? "मुद्दती निक्षेप दर" : "Fixed deposit rate"}</td>
                        <td>{a.fd12 !== null ? `${numberText(locale, a.fd12, 2)}%` : missing}</td>
                        <td>{b.fd12 !== null ? `${numberText(locale, b.fd12, 2)}%` : missing}</td>
                      </tr>
                    ) : (
                      (() => {
                        const scoped = rows.filter((r) => {
                          if (focusProduct === "dollarCardFees") {
                            return r.label.includes("USD") || r.label.includes("डलर");
                          }
                          if (focusProduct === "mobileBankingFees") {
                            return (
                              r.label.includes("Mobile") ||
                              r.label.includes("PIN") ||
                              r.label.includes("मोबाइल") ||
                              r.label.includes("पिन")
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
                                {locale === "ne"
                                  ? "दुवै बैंकका प्रकाशित रकम उपलब्ध छैनन्"
                                  : "Published amounts are not available for both banks."}
                              </td>
                            </tr>
                          );
                        }
                        return filteredRows.map((r) => (
                          <tr key={r.label}>
                            <td>{r.label}</td>
                            <td>
                              {r.label === (locale === "ne" ? "पिन रिसेट" : "PIN Reset") &&
                              a.pinResetEntries.length > 0 ? (
                                <div style={{ display: "grid", gap: 4 }}>
                                  {a.pinResetEntries.map((entry) => (
                                    <span key={entry.event}>
                                      {entry.event}:{" "}
                                      {entry.value === 0
                                        ? locale === "ne"
                                          ? "निःशुल्क"
                                          : "Free"
                                        : amountText(locale, String(entry.value), "NPR")}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                r.va
                              )}
                            </td>
                            <td>
                              {r.label === (locale === "ne" ? "पिन रिसेट" : "PIN Reset") &&
                              b.pinResetEntries.length > 0 ? (
                                <div style={{ display: "grid", gap: 4 }}>
                                  {b.pinResetEntries.map((entry) => (
                                    <span key={entry.event}>
                                      {entry.event}:{" "}
                                      {entry.value === 0
                                        ? locale === "ne"
                                          ? "निःशुल्क"
                                          : "Free"
                                        : amountText(locale, String(entry.value), "NPR")}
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
                      <td>{t(locale, "officialSources")}</td>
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
                    {locale === "ne"
                      ? "यो तुलना लिङ्क"
                      : "Direct link to this comparison"}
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
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                        fontSize: 13,
                      }}
                    >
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
                      {bank.officialUrl && (
                        <a
                          href={bank.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="st-link-blue"
                        >
                          {locale === "ne" ? "आधिकारिक वेबसाइट" : "Official website"} ↗
                        </a>
                      )}
                    </div>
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
