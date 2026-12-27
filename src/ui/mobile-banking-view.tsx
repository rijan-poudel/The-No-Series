"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { TariffReading } from "../data/tariffs";
import type { EverydayTariff } from "../data/everyday-tariffs";
import { amountText, moneyPath, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";
import { StitchBackRow } from "./shell";

export type MobileDecodedBank = {
  id: string;
  name: string;
  reading: TariffReading;
};

export type EverydayEstimateItem = {
  bank: { id: string; name: string };
  estimate: {
    atm: number | null;
    indiaAtm: number | null;
    renewal: number | null;
    debit: number | null;
    ecom: number | null;
    pinReset: number | null;
    total: number | null;
    tariff?: EverydayTariff;
    source?: string;
  };
  publisher?: string;
};

const DEFAULT_VISIBLE = 12;

export function MobileBankingView({
  decodedDetails,
  missingBanks,
  everydayInput,
  everydayEstimates,
  everydayComplete,
  releaseKind,
}: {
  initialView: "mobile" | "everyday";
  decodedDetails: MobileDecodedBank[];
  missingBanks: { id: string; name: string }[];
  everydayInput: {
    atmRaw: string;
    indiaRaw: string;
    pinRaw: string;
    atmCount: number;
    indiaCount: number;
    pinCount: number;
    mobile: boolean;
    debit: boolean;
    ecom: boolean;
    atmValid: boolean;
    indiaValid: boolean;
    pinValid: boolean;
  };
  everydayEstimates: EverydayEstimateItem[];
  everydayComplete: EverydayEstimateItem[];
  allBanks: { id: string; name: string }[];
  selectedBankId?: string;
  releaseKind: "public" | "demo";
}) {
  const [filter, setFilter] = useState<"all" | "free">("all");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const isDemo = releaseKind === "demo";

  type MobileRow = {
    id: string;
    name: string;
    product: string;
    decoded: boolean;
    annual: number | null;
    signup: number | null;
    pinResetText: string;
    edition: string | null;
    checkedOn: string | undefined;
    source: string | null;
  };

  const allRows: MobileRow[] = useMemo(() => {
    const decoded: MobileRow[] = decodedDetails.map((item) => {
      const charges = item.reading.charges;
      const annualCharge = charges.find(
        (c) => c.annualBasis && c.unit === "NPR",
      );
      const signupCharge = charges.find(
        (c) => c.registrationBasis && c.unit === "NPR",
      );
      const pinCharge = charges.find(
        (c) => c.pinResetChannel && c.unit === "NPR",
      );
      return {
        id: item.id,
        name: item.name,
        product: item.reading.product,
        decoded: true,
        annual: annualCharge ? Number(annualCharge.value) : null,
        signup: signupCharge ? Number(signupCharge.value) : null,
        pinResetText: pinCharge
          ? Number(pinCharge.value) === 0
            ? "Free"
            : amountText(pinCharge.value, "NPR")
          : "Unconfirmed",
        edition: item.reading.edition ?? null,
        checkedOn: item.reading.checkedOn,
        source: item.reading.source,
      };
    });

    const missing: MobileRow[] = missingBanks.map((m) => ({
      id: m.id,
      name: m.name,
      product: "Schedule not yet decoded",
      decoded: false,
      annual: null,
      signup: null,
      pinResetText: "—",
      edition: null,
      checkedOn: undefined,
      source: null,
    }));

    return [...decoded, ...missing];
  }, [decodedDetails, missingBanks]);

  const sortedAll = useMemo(() => {
    return allRows.slice().sort((a, b) => {
      if (a.annual !== null && b.annual !== null) {
        if (a.annual !== b.annual) return a.annual - b.annual;
        return a.name.localeCompare(b.name);
      }
      if (a.annual !== null) return -1;
      if (b.annual !== null) return 1;
      if (a.decoded !== b.decoded) return a.decoded ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [allRows]);

  const withAnnual = sortedAll.filter((r) => r.annual !== null);
  const top3 = withAnnual.slice(0, 3);

  const q = query.trim().toLowerCase();
  const filtered = sortedAll
    .filter((r) => (filter === "free" ? r.annual === 0 : true))
    .filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.product.toLowerCase().includes(q),
    );
  const visible =
    showAll || q.length > 0 ? filtered : filtered.slice(0, DEFAULT_VISIBLE);

  const dotClass = (annual: number | null) => {
    if (annual === null) return "st-dot-muted";
    if (annual <= 150) return "st-dot-mint";
    if (annual <= 250) return "st-dot-blue";
    return "st-dot-tangerine";
  };

  function renderGroup(title: string, pillClass: string, list: MobileRow[]) {
    if (!list.length) return null;
    const countLabel = `${list.length} ${list.length === 1 ? "bank" : "banks"}`;
    return (
      <div className="st-group-card" key={title}>
        <div className="st-group-head">
          <span className={pillClass}>{title}</span>
          <span className="st-group-count">{countLabel}</span>
        </div>
        {list.map((item) => (
          <div className="st-group-row st-cols-mob" key={item.id}>
            <div className="st-row-bank-cell">
              <div className="st-row-bank-main">
                <span
                  className={`st-tier-dot ${dotClass(item.annual)}`}
                  aria-hidden="true"
                />
                <div>
                  <Link
                    href={`${home}/banks/${item.id}`}
                    className="st-row-bank-link"
                  >
                    {item.name}
                  </Link>
                  <span className="st-row-bank-sub">
                    {item.product}
                    {item.edition ? ` · ${item.edition}` : ""}
                    {item.checkedOn && (
                      <>
                        {" "}
                        <RecheckNote
                          checkedOn={item.checkedOn}
                          kind="tariff"
                        />
                      </>
                    )}
                  </span>
                </div>
              </div>
              <span className="st-row-mobile-val">
                {item.annual === 0
                  ? "Free"
                  : item.annual !== null
                    ? `${numberText(item.annual)}/yr`
                    : "—"}
              </span>
            </div>

            <div className="st-row-kv">
              <span className="st-row-mobile-label">PIN Reset</span>
              <span>
                {item.signup === 0
                  ? "Free sign-up"
                  : item.signup !== null
                    ? `Sign-up ${numberText(item.signup)}`
                    : item.pinResetText}
              </span>
            </div>

            <div className="st-only-desktop st-text-right">
              {item.annual === 0 ? (
                <span className="st-mint-pill">Free</span>
              ) : item.annual !== null ? (
                <span
                  className={
                    item.annual >= 300 ? "st-row-val-tang" : "st-row-val-blue"
                  }
                >
                  {numberText(item.annual)}/yr
                </span>
              ) : (
                <span className="st-row-val-muted">
                  {item.decoded ? "Unconfirmed" : "Pending"}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const orderedEveryday = useMemo(() => {
    const list = everydayComplete.length ? everydayComplete : everydayEstimates;
    return list.slice().sort((a, b) => {
      if (a.estimate.total !== null && b.estimate.total !== null)
        return a.estimate.total - b.estimate.total;
      if (a.estimate.total !== null) return -1;
      if (b.estimate.total !== null) return 1;
      return a.bank.name.localeCompare(b.bank.name);
    });
  }, [everydayComplete, everydayEstimates]);

  return (
    <div className="st-page">
      <StitchBackRow />

      <section aria-labelledby="page-title" className="st-cat-hero">
        <div className="st-cat-hero-media">
          <img
            src="/images/hero-mobile-bank.jpg"
            alt="Mobile banking and QR payments 3D illustration"
          />
        </div>
        <div className="st-cat-hero-body">
          <div>
            <span className="st-neutral-pill">
              {decodedDetails.length} decoded schedules · {allRows.length} banks
              total
            </span>
          </div>
          <h1 id="page-title">{t("intentMobileTitle")}</h1>
          <p className="st-cat-hero-desc">
            Annual mobile banking fees, sign-up charges, and PIN reset terms
            across {allRows.length} banks in Nepal, grouped by cost tier.
          </p>

          <div className="st-pill-row">
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setShowAll(false);
              }}
              className={`st-filter-pill ${filter === "all" ? "is-active" : ""}`}
              aria-pressed={filter === "all"}
            >
              All banks
            </button>
            <button
              type="button"
              onClick={() => {
                setFilter("free");
                setShowAll(false);
              }}
              className={`st-filter-pill ${filter === "free" ? "is-active" : ""}`}
              aria-pressed={filter === "free"}
            >
              Free annual fee
            </button>
          </div>
        </div>
      </section>

      {isDemo && (
        <div className="st-demo-banner">
          <span>{t("demo")}</span>
        </div>
      )}

      {(!everydayInput.atmValid ||
        !everydayInput.indiaValid ||
        !everydayInput.pinValid) && (
        <div className="st-demo-banner" role="alert">
          <span>{t("withdrawalError")}</span>
        </div>
      )}

      {top3.length > 0 && (
        <section
          aria-label="Lowest mobile banking fees"
          className="st-podium-section"
        >
          <div className="st-section-head">
            <h2>Lowest annual cost</h2>
            <span className="st-section-meta">Published annual fee</span>
          </div>
          <div className="st-podium-grid">
            {top3.map((item, idx) => (
              <Link
                key={item.id}
                href={`${home}/banks/${item.id}`}
                className={`st-podium-card ${idx === 0 ? "st-podium-card-first" : ""}`}
              >
                <div className="st-podium-top">
                  <span
                    className={idx === 0 ? "st-mint-pill" : "st-neutral-pill"}
                  >
                    #{idx + 1}
                  </span>
                  <span className="st-podium-figure">
                    {item.annual === 0
                      ? "Free"
                      : `NPR ${numberText(item.annual ?? 0)}/yr`}
                  </span>
                </div>
                <div>
                  <h3 className="st-podium-name">{item.name}</h3>
                  <p className="st-podium-sub">
                    {item.edition ?? item.product}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        aria-label="All 37 banks mobile costs"
        className="st-dir-section"
      >
        <div className="st-dir-head-card">
          <div className="st-dir-toolbar">
            <div className="st-search-wrap">
              <span className="st-search-icon" aria-hidden="true">
                <Search size={16} />
              </span>
              <input
                type="search"
                className="st-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${allRows.length} banks or apps...`}
                aria-label="Search banks"
              />
            </div>

            <div className="st-legend-row">
              <span className="st-legend-item">
                <span className="st-tier-dot st-dot-mint" aria-hidden="true" />
                Free–150
              </span>
              <span className="st-legend-item">
                <span className="st-tier-dot st-dot-blue" aria-hidden="true" />
                200–250
              </span>
              <span className="st-legend-item">
                <span
                  className="st-tier-dot st-dot-tangerine"
                  aria-hidden="true"
                />
                300+
              </span>
            </div>
          </div>

          <div className="st-col-bar st-cols-mob">
            <span>Bank &amp; Schedule</span>
            <span>Sign-up / PIN Reset</span>
            <span className="st-text-right">Annual Fee (NPR)</span>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="st-empty-card">
            {filter === "free"
              ? "No decoded bank schedule confirms a NPR 0 annual fee yet."
              : "No matching banks found."}
          </div>
        ) : (
          <>
            {renderGroup(
              "Free · NPR 0/yr",
              "st-mint-pill",
              visible.filter((r) => r.annual === 0),
            )}
            {renderGroup(
              "Low Cost · NPR 150–250/yr",
              "st-blue-pill",
              visible.filter(
                (r) => r.annual !== null && r.annual > 0 && r.annual <= 250,
              ),
            )}
            {renderGroup(
              "Standard · NPR 300+/yr",
              "st-tangerine-pill",
              visible.filter((r) => r.annual !== null && r.annual >= 300),
            )}
            {renderGroup(
              "Annual fee unconfirmed / not decoded yet",
              "st-neutral-pill",
              visible.filter((r) => r.annual === null),
            )}
          </>
        )}

        <div className="st-dir-footer">
          <span className="st-dir-count">
            Showing {visible.length} of {filtered.length}{" "}
            {filtered.length === 1 ? "bank" : "banks"}
          </span>
          {filtered.length > DEFAULT_VISIBLE && q.length === 0 && (
            <button
              type="button"
              className="st-toggle-btn"
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll
                ? `Show top ${DEFAULT_VISIBLE}`
                : `Show all ${filtered.length}`}
            </button>
          )}
        </div>
      </section>

      <div className="st-disclosure-stack">
        {orderedEveryday.length > 0 && (
          <details className="st-disclosure-card">
            <summary className="st-disclosure-summary">
              <span>
                Everyday annual cost estimate (12 off-us ATM withdrawals +
                mobile renewal)
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="st-disclosure-body">
              <div style={{ display: "grid", gap: 8 }}>
                {orderedEveryday.slice(0, 10).map((item) => (
                  <div
                    key={item.bank.id}
                    className="st-group-row"
                    style={{
                      gridTemplateColumns: "1fr auto",
                      borderRadius: 10,
                      background: "var(--surface-low)",
                      padding: "10px 14px",
                    }}
                  >
                    <Link
                      href={`${home}/banks/${item.bank.id}`}
                      className="st-row-bank-link"
                      style={{ fontSize: 14 }}
                    >
                      {item.bank.name}
                    </Link>
                    <span className="st-row-val-blue" style={{ fontSize: 14 }}>
                      {item.estimate.total !== null
                        ? amountText(String(item.estimate.total), "NPR")
                        : t("costIncomplete")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </details>
        )}

        <details className="st-disclosure-card">
          <summary className="st-disclosure-summary">
            <span>
              Evidence date notes, stuck transfers &amp; NRB complaint guide
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="st-disclosure-body">
            <p className="st-cat-hero-desc" style={{ marginBottom: 14 }}>
              Each bank fee carries only the date its official schedule states.
              Schedules past the review window are flagged without guessing
              newer amounts.
            </p>
            <div className="st-pill-row">
              <Link
                href={home + "/resolve"}
                className="st-filter-pill st-filter-pill-sm"
              >
                NRB Gunaso &amp; troubleshooting
              </Link>
              <Link
                href={home + "/methodology"}
                className="st-filter-pill st-filter-pill-sm"
              >
                {t("methodology")}
              </Link>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
