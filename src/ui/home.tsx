"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { moneyPath, numberText } from "./copy";
import { StitchMissing } from "./stitch-primitives";
import { verificationDate } from "./verification-date";

export type HubDuelBank = {
  id: string;
  name: string;
  shortName: string;
  fd12: string | null;
  usdIssuance: string | null;
  usdIssuanceUnit?: "NPR" | "USD" | null;
  mobileAnnual: string | null;
};

export function MoneyHome({
  bankCount,
  checkedDate,
  parkStat,
  dollarStat,
  mobileStat,
  duelBanks,
}: {
  bankCount: number;
  checkedDate: string;
  parkStat: string;
  dollarStat: string;
  mobileStat: string;
  duelBanks: HubDuelBank[];
}) {
  const home = moneyPath();
  const defaultA =
    duelBanks.find((b) => b.id === "nabil")?.id ?? duelBanks[0]?.id ?? "";
  const defaultB =
    duelBanks.find((b) => b.id === "global-ime" && b.id !== defaultA)?.id ??
    duelBanks.find((b) => b.id !== defaultA)?.id ??
    "";

  const [bankAId, setBankAId] = useState(defaultA);
  const [bankBId, setBankBId] = useState(defaultB);
  const [previewOpen, setPreviewOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  const bankA = duelBanks.find((b) => b.id === bankAId) ?? duelBanks[0];
  const bankB = duelBanks.find((b) => b.id === bankBId) ?? duelBanks[1];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setPreviewOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (
        dockRef.current &&
        e.target instanceof Node &&
        !dockRef.current.contains(e.target)
      ) {
        setPreviewOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  function swapBanks() {
    setBankAId(bankBId);
    setBankBId(bankAId);
  }

  const formatRate = (v: string | null) =>
    v ? `${numberText(v, 2)}%` : <StitchMissing label="No rate reading" />;
  const formatMoney = (v: string | null, unit: "NPR" | "USD" = "NPR") => {
    if (!v) return <StitchMissing label="No fee reading" />;
    const n = Number(v);
    if (n === 0) return "Free";
    if (unit === "USD") return `USD ${numberText(n, 2)}`;
    return `NPR ${numberText(n)}`;
  };
  const formatVs = (
    v: string | null,
    kind: "rate" | "npr",
    unit: "NPR" | "USD" = "NPR",
  ) => {
    if (!v)
      return (
        <StitchMissing
          label={kind === "rate" ? "No comparable rate" : "No comparable fee"}
        />
      );
    if (kind === "rate") return `vs ${numberText(v, 2)}%`;
    const n = Number(v);
    if (n === 0) return "vs Free";
    if (unit === "USD") return `vs USD ${numberText(n, 2)}`;
    return `vs ${numberText(n)}`;
  };

  return (
    <div className="st-hub">
      <div className="st-hub-inner">
        {/* Centered brand logo centerpiece */}
        <section aria-labelledby="hero-heading" className="st-hub-hero st-rise">
          <h1 id="hero-heading" className="st-hub-logo" aria-label="No Money">
            <span className="st-hub-logo-mark" aria-hidden="true">
              No
            </span>
            <span className="st-hub-logo-word" aria-hidden="true">
              Money
            </span>
          </h1>
          <p className="st-hub-sub">
            {numberText(bankCount)} banks, finance &amp; co-ops in Nepal.
            Official rates &amp; fees, checked {verificationDate(checkedDate)}.
          </p>
        </section>

        {/* Primary action: Compare any 2 banks right in the hero zone */}
        <div className="st-duel-dock-wrap st-rise st-rise-1">
          <div className="st-duel-dock st-duel-dock-hero" ref={dockRef}>
            <select
              aria-label="Select first bank to compare"
              className="st-duel-select"
              value={bankAId}
              onChange={(e) => setBankAId(e.target.value)}
            >
              {duelBanks.map((b) => (
                <option key={b.id} value={b.id} disabled={b.id === bankBId}>
                  {b.shortName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={swapBanks}
              aria-label="Swap banks"
              className="st-duel-vs"
            >
              vs
            </button>

            <select
              aria-label="Select second bank to compare"
              className="st-duel-select"
              value={bankBId}
              onChange={(e) => setBankBId(e.target.value)}
            >
              {duelBanks.map((b) => (
                <option key={b.id} value={b.id} disabled={b.id === bankAId}>
                  {b.shortName}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-expanded={previewOpen}
              aria-controls="duel-result-popover"
              onClick={() => setPreviewOpen((v) => !v)}
              className="st-duel-go"
            >
              <span>Compare</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>

            {previewOpen && bankA && bankB && (
              <div
                id="duel-result-popover"
                role="dialog"
                aria-label="Instant bank comparison"
                className="st-popover st-popover-below"
              >
                <div className="st-popover-head">
                  <span className="st-popover-title">
                    {bankA.shortName} vs {bankB.shortName}
                  </span>
                  <button
                    type="button"
                    aria-label="Close comparison"
                    className="st-popover-close"
                    onClick={() => setPreviewOpen(false)}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>

                <div className="st-duel-preview-grid">
                  <div className="st-duel-preview-cell">
                    <p className="st-duel-preview-label">12m FD</p>
                    <p className="st-duel-preview-val">
                      {formatRate(bankA.fd12)}
                    </p>
                    <p className="st-duel-preview-sub">
                      {formatVs(bankB.fd12, "rate")}
                    </p>
                  </div>
                  <div className="st-duel-preview-cell">
                    <p className="st-duel-preview-label">Dollar card</p>
                    <p className="st-duel-preview-val">
                      {formatMoney(
                        bankA.usdIssuance,
                        bankA.usdIssuanceUnit ?? "NPR",
                      )}
                    </p>
                    <p className="st-duel-preview-sub">
                      {formatVs(
                        bankB.usdIssuance,
                        "npr",
                        bankB.usdIssuanceUnit ?? "NPR",
                      )}
                    </p>
                  </div>
                  <div className="st-duel-preview-cell">
                    <p className="st-duel-preview-label">Mobile / yr</p>
                    <p className="st-duel-preview-val">
                      {formatMoney(bankA.mobileAnnual)}
                    </p>
                    <p className="st-duel-preview-sub">
                      {formatVs(bankB.mobileAnnual, "npr")}
                    </p>
                  </div>
                </div>

                <div className="st-popover-foot">
                  <Link
                    href={`${home}/compare?a=${encodeURIComponent(bankA.id)}&b=${encodeURIComponent(bankB.id)}`}
                    className="st-popover-link"
                  >
                    <span>Full side-by-side matrix</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3 interactive category cards */}
        <section
          aria-label="Explore bank rates and fees"
          className="st-hub-grid st-rise st-rise-2"
        >
          <Link
            href={home + "/fixed-deposits?term=12&payout=maturity"}
            className="st-task-card"
          >
            <div className="st-task-media">
              <img
                src="/images/hero-park-money.jpg"
                alt="Fixed deposits and savings"
                width={400}
                height={300}
              />
            </div>
            <div className="st-task-body">
              <div className="st-task-copy">
                <h2>Park money</h2>
                <p className="st-task-stat">{parkStat}</p>
              </div>
              <span className="st-task-cta-pill">
                <span>Explore</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link
            href={home + "/dollar-cards?fee=issuance&form=virtual"}
            className="st-task-card"
          >
            <div className="st-task-media">
              <img
                src="/images/hero-dollar-card.jpg"
                alt="Prepaid dollar cards"
                width={400}
                height={300}
              />
            </div>
            <div className="st-task-body">
              <div className="st-task-copy">
                <h2>Pay in dollars</h2>
                <p className="st-task-stat">{dollarStat}</p>
              </div>
              <span className="st-task-cta-pill">
                <span>Explore</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link href={home + "/mobile-banking"} className="st-task-card">
            <div className="st-task-media">
              <img
                src="/images/hero-mobile-bank.jpg"
                alt="Mobile banking fees"
                width={400}
                height={300}
              />
            </div>
            <div className="st-task-body">
              <div className="st-task-copy">
                <h2>Bank from my phone</h2>
                <p className="st-task-stat">{mobileStat}</p>
              </div>
              <span className="st-task-cta-pill">
                <span>Explore</span>
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </div>
          </Link>
        </section>

        {/* Quiet single-row quick links */}
        <nav aria-label="More tools" className="st-hub-links st-rise st-rise-3">
          <Link href={home + "/savings"}>Savings</Link>
          <Link href={home + "/branches"}>Branches</Link>
          <Link href={home + "/resolve"}>NRB Gunaso</Link>
          <Link href={home + "/coverage"}>Coverage</Link>
          <Link href={home + "/methodology"}>Methodology</Link>
          <Link href={home + "/agents"}>Developers</Link>
        </nav>
      </div>
    </div>
  );
}
