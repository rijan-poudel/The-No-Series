"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Info, X, Zap } from "lucide-react";
import { moneyPath, numberText, t } from "./copy";
import { verificationDate } from "./verification-date";

export type HubDuelBank = {
  id: string;
  name: string;
  shortName: string;
  fd12: string | null;
  usdIssuance: string | null;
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
  const [openPopover, setOpenPopover] = useState<"none" | "duel" | "info">(
    "none",
  );
  const dockRef = useRef<HTMLDivElement>(null);

  const bankA = duelBanks.find((b) => b.id === bankAId) ?? duelBanks[0];
  const bankB = duelBanks.find((b) => b.id === bankBId) ?? duelBanks[1];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenPopover("none");
    }
    function onClick(e: MouseEvent) {
      if (
        dockRef.current &&
        e.target instanceof Node &&
        !dockRef.current.contains(e.target)
      ) {
        setOpenPopover("none");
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
    v ? `${numberText(v, 2)}%` : "Unconfirmed";
  const formatNpr = (v: string | null) => {
    if (!v) return "Unconfirmed";
    const n = Number(v);
    if (n === 0) return "Free";
    return `NPR ${numberText(n)}`;
  };
  const formatVs = (v: string | null, kind: "rate" | "npr") => {
    if (!v) return "—";
    if (kind === "rate") return `vs ${numberText(v, 2)}%`;
    const n = Number(v);
    if (n === 0) return "vs Free";
    return `vs ${numberText(n)}`;
  };

  return (
    <div className="st-hub">
      <div className="st-hub-inner">
        {/* Clean Brand & Prompt (Stitch NoMoneyHub.html) */}
        <section aria-labelledby="hero-heading" className="st-hub-hero">
          <div className="st-brand">
            <span className="st-brand-mark" aria-hidden="true">
              No
            </span>
            <span className="st-brand-name">Money</span>
          </div>
          <h1 id="hero-heading">What do you need to do with your money?</h1>
        </section>

        {/* 3 Full-Bleed Graphic Cards */}
        <section aria-label="Money tasks" className="st-hub-grid">
          <article className="st-task-card">
            <div className="st-task-media">
              <img
                src="/images/hero-park-money.jpg"
                alt="Fixed deposits and savings 3D illustration"
              />
            </div>
            <div className="st-task-body">
              <div className="st-task-copy">
                <span className="st-task-badge">Fixed deposits &amp; savings</span>
                <h2>{t("intentParkTitle")}</h2>
                <p className="st-task-stat">{parkStat}</p>
              </div>
              <Link
                href={home + "/fixed-deposits?term=12&payout=maturity"}
                className="st-task-cta"
              >
                <span>See deposit rates</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="st-task-card">
            <div className="st-task-media">
              <img
                src="/images/hero-dollar-card.jpg"
                alt="Prepaid dollar card 3D illustration"
              />
            </div>
            <div className="st-task-body">
              <div className="st-task-copy">
                <span className="st-task-badge">Prepaid dollar cards</span>
                <h2>{t("intentDollarTitle")}</h2>
                <p className="st-task-stat">{dollarStat}</p>
              </div>
              <Link
                href={home + "/dollar-cards?fee=issuance&form=virtual"}
                className="st-task-cta"
              >
                <span>Compare card fees</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </article>

          <article className="st-task-card">
            <div className="st-task-media">
              <img
                src="/images/hero-mobile-bank.jpg"
                alt="Mobile banking and QR payments 3D illustration"
              />
            </div>
            <div className="st-task-body">
              <div className="st-task-copy">
                <span className="st-task-badge">Mobile &amp; everyday costs</span>
                <h2>{t("intentMobileTitle")}</h2>
                <p className="st-task-stat">{mobileStat}</p>
              </div>
              <Link href={home + "/mobile-banking"} className="st-task-cta">
                <span>Check mobile fees</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </article>
        </section>

        {/* Creative Floating Bank Duel Capsule */}
        <div className="st-duel-dock-wrap">
          <div className="st-duel-dock" ref={dockRef}>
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
              aria-expanded={openPopover === "duel"}
              aria-controls="duel-result-popover"
              onClick={() =>
                setOpenPopover(openPopover === "duel" ? "none" : "duel")
              }
              className="st-duel-go"
            >
              <span>Compare</span>
              <Zap size={15} aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-expanded={openPopover === "info"}
              aria-controls="dock-info-popover"
              aria-label="Methodology and data info"
              onClick={() =>
                setOpenPopover(openPopover === "info" ? "none" : "info")
              }
              className="st-duel-info"
            >
              <Info size={17} aria-hidden="true" />
            </button>

            {openPopover === "duel" && bankA && bankB && (
              <div
                id="duel-result-popover"
                role="dialog"
                aria-label="Instant bank comparison"
                className="st-popover st-popover-center"
              >
                <div className="st-popover-head">
                  <span className="st-popover-title">
                    {bankA.shortName} vs {bankB.shortName}
                  </span>
                  <button
                    type="button"
                    aria-label="Close comparison"
                    className="st-popover-close"
                    onClick={() => setOpenPopover("none")}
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
                    <p className="st-duel-preview-label">$ Card</p>
                    <p className="st-duel-preview-val">
                      {formatNpr(bankA.usdIssuance)}
                    </p>
                    <p className="st-duel-preview-sub">
                      {formatVs(bankB.usdIssuance, "npr")}
                    </p>
                  </div>
                  <div className="st-duel-preview-cell">
                    <p className="st-duel-preview-label">Mobile/yr</p>
                    <p className="st-duel-preview-val">
                      {formatNpr(bankA.mobileAnnual)}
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

            {openPopover === "info" && (
              <div
                id="dock-info-popover"
                role="dialog"
                aria-label="About No Money"
                className="st-popover st-popover-end"
              >
                <div className="st-popover-head">
                  <div className="st-brand">
                    <span
                      className="st-brand-mark"
                      aria-hidden="true"
                      style={{ width: 22, height: 22, fontSize: 11 }}
                    >
                      No
                    </span>
                    <span className="st-popover-title">Independent</span>
                  </div>
                  <span className="st-group-count">
                    <time dateTime={checkedDate}>
                      {verificationDate(checkedDate)}
                    </time>
                  </span>
                </div>

                <p
                  style={{
                    margin: "12px 0 0",
                    fontSize: 14,
                    lineHeight: 1.5,
                    color: "var(--ink-muted)",
                  }}
                >
                  {numberText(bankCount)} banks in Nepal. No sponsored rankings,
                  no affiliate links.
                </p>

                <div className="st-info-links">
                  <Link href={home + "/savings"} className="st-info-chip">
                    Savings
                  </Link>
                  <Link
                    href={home + "/mobile-banking?view=everyday"}
                    className="st-info-chip"
                  >
                    Everyday costs
                  </Link>
                  <Link href={home + "/resolve"} className="st-info-chip">
                    NRB guide
                  </Link>
                  <Link href={home + "/coverage"} className="st-info-chip">
                    {t("coverage")}
                  </Link>
                  <Link href={home + "/branches"} className="st-info-chip">
                    {t("branchesAndHelp")}
                  </Link>
                  <Link href={home + "/methodology"} className="st-info-chip">
                    {t("methodology")}
                  </Link>
                  <Link href={home + "/agents"} className="st-info-chip">
                    {t("forDevelopers")}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
