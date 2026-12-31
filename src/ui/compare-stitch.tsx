"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { BankKind } from "../data/banks";
import { amountText, moneyPath, numberText, t } from "./copy";
import {
  StitchDemoBanner,
  StitchMissing,
  StitchPage,
} from "./stitch-primitives";

export type CompareBankData = {
  id: string;
  name: string;
  kind: BankKind;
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
  const home = moneyPath();
  const [selectedA, setSelectedA] = useState(leftId);
  const [selectedB, setSelectedB] = useState(rightId);

  useEffect(() => {
    setSelectedA(leftId);
    setSelectedB(rightId);
  }, [leftId, rightId]);

  const a = banks.find((b) => b.id === selectedA) ?? banks[0];
  const b =
    banks.find((x) => x.id === selectedB && x.id !== a?.id) ??
    banks.find((x) => x.id !== a?.id) ??
    banks[1];

  function updatePair(nextA: string, nextB: string) {
    if (!nextA || !nextB || nextA === nextB) return;
    setSelectedA(nextA);
    setSelectedB(nextB);
    if (typeof window !== "undefined") {
      const next = new URLSearchParams(window.location.search);
      next.set("a", nextA);
      next.set("b", nextB);
      window.history.replaceState(
        null,
        "",
        `${home}/compare?${next.toString()}`,
      );
    }
  }

  function swap() {
    if (a && b) updatePair(b.id, a.id);
  }

  const missing = <StitchMissing label="No reading" />;

  type MatrixRow = {
    label: string;
    va: ReactNode;
    vb: ReactNode;
    missA: boolean;
    missB: boolean;
    winA: boolean;
    winB: boolean;
  };

  const rows: MatrixRow[] = [];
  if (a && b) {
    rows.push({
      label: "12m FD",
      va: a.fd12 !== null ? `${numberText(a.fd12, 2)}%` : missing,
      vb: b.fd12 !== null ? `${numberText(b.fd12, 2)}%` : missing,
      missA: a.fd12 === null,
      missB: b.fd12 === null,
      winA: a.fd12 !== null && b.fd12 !== null && a.fd12 > b.fd12,
      winB: a.fd12 !== null && b.fd12 !== null && b.fd12 > a.fd12,
    });

    rows.push({
      label: "Savings",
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
      label: "USD issuance",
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
      label: "USD reload",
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
      label: "USD renewal",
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
      label: "Mobile / yr",
      va: fmtNpr(a.mobileYr),
      vb: fmtNpr(b.mobileYr),
      missA: a.mobileYr === null,
      missB: b.mobileYr === null,
      winA:
        a.mobileYr !== null && b.mobileYr !== null && a.mobileYr < b.mobileYr,
      winB:
        a.mobileYr !== null && b.mobileYr !== null && b.mobileYr < a.mobileYr,
    });

    rows.push({
      label: "Mobile sign-up",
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
    const pinLabel =
      a.pinResetChannel &&
      a.pinResetChannel === b.pinResetChannel &&
      a.pinResetChannel !== "unspecified"
        ? `PIN reset (${a.pinResetChannel === "self-service" ? "self-service" : a.pinResetChannel})`
        : "PIN reset";
    rows.push({
      label: pinLabel,
      va: fmtNpr(a.pinReset),
      vb: fmtNpr(b.pinReset),
      missA: a.pinReset === null,
      missB: b.pinReset === null,
      winA: pinComparable && (a.pinReset as number) < (b.pinReset as number),
      winB: pinComparable && (b.pinReset as number) < (a.pinReset as number),
    });
  }

  const allChannels =
    a && b
      ? Array.from(
          new Set([
            ...a.pinResetEntries.map((e) => e.channel),
            ...b.pinResetEntries.map((e) => e.channel),
          ]),
        )
      : [];

  return (
    <StitchPage
      backHref={home}
      narrow
      demoBanner={isDemo ? <StitchDemoBanner /> : undefined}
    >
      <section aria-labelledby="compare-heading" className="st-compare-head">
        <h1 id="compare-heading">Compare any 2 banks</h1>

        <div className="st-duel-bar">
          <select
            aria-label="First bank"
            className="st-select"
            value={a?.id ?? ""}
            onChange={(e) => updatePair(e.target.value, b?.id ?? "")}
          >
            {banks.map((item) => (
              <option
                key={item.id}
                value={item.id}
                disabled={item.id === b?.id}
              >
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
            className="st-select"
            value={b?.id ?? ""}
            onChange={(e) => updatePair(a?.id ?? "", e.target.value)}
          >
            {banks.map((item) => (
              <option
                key={item.id}
                value={item.id}
                disabled={item.id === a?.id}
              >
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {a && b && (
        <>
          <section
            id="results"
            aria-label="Comparison matrix"
            className="st-matrix"
          >
            <div className="st-matrix-head">
              <Link href={`${home}/banks/${a.id}`} className="st-link-blue">
                {a.name}
              </Link>
              <span className="st-matrix-head-mid">Metric</span>
              <Link
                href={`${home}/banks/${b.id}`}
                className="st-link-blue"
                style={{ justifyContent: "flex-end" }}
              >
                {b.name}
              </Link>
            </div>

            {rows.map((row) => (
              <div className="st-matrix-row" key={row.label}>
                <span
                  className={`st-matrix-val${row.winA ? " is-win" : ""}${row.missA ? " is-miss" : ""}`}
                >
                  {row.va}
                </span>
                <span className="st-matrix-metric">{row.label}</span>
                <span
                  className={`st-matrix-val is-right${row.winB ? " is-win" : ""}${row.missB ? " is-miss" : ""}`}
                >
                  {row.vb}
                </span>
              </div>
            ))}
          </section>

          <p className="st-rule-note" style={{ textAlign: "center" }}>
            Better same-unit values are highlighted in green. Missing and
            cross-unit fees stay unranked.
          </p>

          <details
            className="st-disclosure"
            open={Boolean(focusProduct || feesFilter)}
          >
            <summary className="st-disclosure-sum">
              <span>Detailed breakdown &amp; official sources</span>
              <ChevronDown
                size={18}
                className="st-disclosure-chev"
                aria-hidden="true"
              />
            </summary>
            <div className="st-disclosure-body">
              <div className="st-table-wrap" style={{ marginTop: 8 }}>
                <table className="st-table">
                  <thead>
                    <tr>
                      <th scope="col">Detail</th>
                      <th scope="col">{a.name}</th>
                      <th scope="col">{b.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {focusProduct === "savingsAccounts" ? (
                      <>
                        <tr>
                          <td>Savings rate</td>
                          <td>
                            {a.sav !== null
                              ? `${numberText(a.sav, 2)}%`
                              : missing}
                          </td>
                          <td>
                            {b.sav !== null
                              ? `${numberText(b.sav, 2)}%`
                              : missing}
                          </td>
                        </tr>
                        <tr>
                          <td>Savings minimum</td>
                          <td>
                            {a.savMinNpr !== null ? (
                              amountText(a.savMinNpr, "NPR")
                            ) : (
                              <StitchMissing label="Minimum balance not in this reading" />
                            )}
                            {a.savBalanceStatus === "fits" &&
                              " · Meets the listed minimum"}
                            {a.savBalanceStatus === "short" &&
                              " · Below the listed minimum"}
                          </td>
                          <td>
                            {b.savMinNpr !== null ? (
                              amountText(b.savMinNpr, "NPR")
                            ) : (
                              <StitchMissing label="Minimum balance not in this reading" />
                            )}
                            {b.savBalanceStatus === "fits" &&
                              " · Meets the listed minimum"}
                            {b.savBalanceStatus === "short" &&
                              " · Below the listed minimum"}
                          </td>
                        </tr>
                      </>
                    ) : focusProduct === "dollarCardFees" ? (
                      (() => {
                        const fmt = (
                          v: number | null,
                          unit: "NPR" | "USD" | "percent" | null,
                        ) => {
                          if (v === null || unit === null) return missing;
                          if (v === 0 && unit !== "percent") return "Free";
                          if (unit === "percent") return `${numberText(v)}%`;
                          if (unit === "USD") return `USD ${numberText(v, 2)}`;
                          return `NPR ${numberText(v)}`;
                        };
                        const cardRows = [
                          {
                            label: "Issuance",
                            va: a.usdIssuance,
                            vb: b.usdIssuance,
                            ua: a.usdIssuanceUnit,
                            ub: b.usdIssuanceUnit,
                          },
                          {
                            label: "Reload",
                            va: a.usdReload,
                            vb: b.usdReload,
                            ua: a.usdReloadUnit,
                            ub: b.usdReloadUnit,
                          },
                          {
                            label: "Renewal",
                            va: a.usdRenewal,
                            vb: b.usdRenewal,
                            ua: a.usdRenewalUnit,
                            ub: b.usdRenewalUnit,
                          },
                        ].filter((r) => {
                          const hasBoth = r.va !== null && r.vb !== null;
                          if (feesFilter === "both") return hasBoth;
                          if (feesFilter === "gaps") return !hasBoth;
                          return true;
                        });
                        return cardRows.length ? (
                          cardRows.map((r) => (
                            <tr key={r.label}>
                              <td>{r.label}</td>
                              <td>{fmt(r.va, r.ua)}</td>
                              <td>{fmt(r.vb, r.ub)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={3}
                              style={{ color: "var(--ink-muted)" }}
                            >
                              No dollar card fees match this filter for both
                              banks.
                            </td>
                          </tr>
                        );
                      })()
                    ) : (
                      <>
                        <tr>
                          <td>Bank class</td>
                          <td>
                            {a.kind === "commercial"
                              ? "Class A · Commercial"
                              : "Class B · Development"}
                          </td>
                          <td>
                            {b.kind === "commercial"
                              ? "Class A · Commercial"
                              : "Class B · Development"}
                          </td>
                        </tr>
                        <tr>
                          <td>Head office</td>
                          <td>{a.office}</td>
                          <td>{b.office}</td>
                        </tr>
                        <tr>
                          <td>Savings minimum</td>
                          <td>
                            {a.savMinNpr !== null ? (
                              amountText(a.savMinNpr, "NPR")
                            ) : (
                              <StitchMissing label="Minimum balance not in this reading" />
                            )}
                            {a.savBalanceStatus === "fits" &&
                              " · Meets the listed minimum"}
                            {a.savBalanceStatus === "short" &&
                              " · Below the listed minimum"}
                          </td>
                          <td>
                            {b.savMinNpr !== null ? (
                              amountText(b.savMinNpr, "NPR")
                            ) : (
                              <StitchMissing label="Minimum balance not in this reading" />
                            )}
                            {b.savBalanceStatus === "fits" &&
                              " · Meets the listed minimum"}
                            {b.savBalanceStatus === "short" &&
                              " · Below the listed minimum"}
                          </td>
                        </tr>
                        {allChannels.map((ch) => {
                          const entryA = a.pinResetEntries.find(
                            (e) => e.channel === ch,
                          );
                          const entryB = b.pinResetEntries.find(
                            (e) => e.channel === ch,
                          );
                          return (
                            <tr key={ch}>
                              <td>
                                {entryA?.event ??
                                  entryB?.event ??
                                  (ch === "unspecified"
                                    ? "PIN reset"
                                    : `PIN reset (${ch})`)}
                              </td>
                              <td>
                                {entryA
                                  ? entryA.value === 0
                                    ? "Free"
                                    : amountText(entryA.value.toFixed(2), "NPR")
                                  : missing}
                              </td>
                              <td>
                                {entryB
                                  ? entryB.value === 0
                                    ? "Free"
                                    : amountText(entryB.value.toFixed(2), "NPR")
                                  : missing}
                              </td>
                            </tr>
                          );
                        })}
                      </>
                    )}
                    <tr>
                      <td>{t("officialSources")}</td>
                      {[a, b].map((bank) => (
                        <td key={bank.id}>
                          <div style={{ display: "grid", gap: 6 }}>
                            {bank.sources.map((src) => (
                              <a
                                key={src.url + src.label}
                                href={src.url}
                                rel="noreferrer"
                                className="st-link-blue"
                              >
                                <span>{src.label}</span>
                                <ExternalLink size={13} aria-hidden="true" />
                              </a>
                            ))}
                            {!bank.sources.length && bank.officialUrl && (
                              <a
                                href={bank.officialUrl}
                                rel="noreferrer"
                                className="st-link-blue"
                              >
                                <span>Official website</span>
                                <ExternalLink size={13} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {directCompareUrl && a && b && (
                <p style={{ margin: "12px 0 0", fontSize: 13 }}>
                  <a
                    href={directCompareUrl
                      .replace(/([?&]a=)[^&]*/, `$1${encodeURIComponent(a.id)}`)
                      .replace(
                        /([?&]b=)[^&]*/,
                        `$1${encodeURIComponent(b.id)}`,
                      )}
                    className="st-link-blue"
                  >
                    Direct link to this comparison
                  </a>
                </p>
              )}
            </div>
          </details>
        </>
      )}
    </StitchPage>
  );
}
