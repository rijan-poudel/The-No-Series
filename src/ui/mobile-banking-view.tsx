"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { TariffReading } from "../data/tariffs";
import type { EverydayTariff } from "../data/everyday-tariffs";
import { orderEverydayCosts } from "../domain/usage-cost";
import { amountText, moneyPath, numberText, t, type Locale } from "./copy";
import { evidenceNote } from "./evidence-date";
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
  locale,
  decodedDetails,
  missingBanks,
  everydayInput,
  everydayEstimates,
  everydayComplete,
  releaseKind,
  today,
}: {
  locale: Locale;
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
  today: string;
}) {
  const [filter, setFilter] = useState<"all" | "free">("all");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath(locale);
  const isDemo = releaseKind === "demo";

  type MobileRow = {
    id: string;
    name: string;
    product: string;
    decoded: boolean;
    annual: number | null;
    signup: number | null;
    pinResetText: string;
    datedLabel: string | null;
    isAged: boolean;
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
      const dated = evidenceNote(
        locale,
        item.reading,
        today,
        90,
      );
      const basisWord = dated
        ? dated.basis === "checked"
          ? locale === "ne"
            ? "जाँचिएको"
            : "Checked"
          : dated.basis === "published"
            ? locale === "ne"
              ? "प्रकाशित"
              : "Published"
            : locale === "ne"
              ? "लागू"
              : "Effective"
        : "";
      return {
        id: item.id,
        name: item.name,
        product: item.reading.product,
        decoded: true,
        annual: annualCharge ? Number(annualCharge.value) : null,
        signup: signupCharge ? Number(signupCharge.value) : null,
        pinResetText: pinCharge
          ? Number(pinCharge.value) === 0
            ? locale === "ne"
              ? "निःशुल्क"
              : "Free"
            : amountText(locale, pinCharge.value, "NPR")
          : locale === "ne"
            ? "पुष्टि बाँकी"
            : "Unconfirmed",
        datedLabel: dated
          ? `${basisWord}: ${dated.label}${dated.age ? ` · ${dated.age}` : ""}`
          : null,
        isAged: Boolean(dated?.age),
        source: item.reading.source,
      };
    });

    const missing: MobileRow[] = missingBanks.map((m) => ({
      id: m.id,
      name: m.name,
      product:
        locale === "ne" ? "शुल्क सूची संकलन बाँकी" : "Schedule not yet decoded",
      decoded: false,
      annual: null,
      signup: null,
      pinResetText: "—",
      datedLabel: null,
      isAged: false,
      source: null,
    }));

    return [...decoded, ...missing];
  }, [decodedDetails, missingBanks, locale, today]);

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
    const countLabel =
      locale === "ne"
        ? `${numberText(locale, list.length)} बैंक`
        : `${list.length} ${list.length === 1 ? "bank" : "banks"}`;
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
                    {item.datedLabel ? ` · ${item.datedLabel}` : ""}
                  </span>
                </div>
              </div>
              <span className="st-row-mobile-val">
                {item.annual === 0
                  ? locale === "ne"
                    ? "निःशुल्क"
                    : "Free"
                  : item.annual !== null
                    ? `${numberText(locale, item.annual)}/yr`
                    : "—"}
              </span>
            </div>

            <div className="st-row-kv">
              <span className="st-row-mobile-label">
                {locale === "ne" ? "पिन रिसेट" : "PIN Reset"}
              </span>
              <span>
                {item.signup === 0
                  ? locale === "ne"
                    ? "दर्ता निःशुल्क"
                    : "Free sign-up"
                  : item.signup !== null
                    ? locale === "ne"
                      ? `दर्ता ${numberText(locale, item.signup)}`
                      : `Sign-up ${numberText(locale, item.signup)}`
                    : item.pinResetText}
              </span>
            </div>

            <div className="st-only-desktop st-text-right">
              {item.annual === 0 ? (
                <span className="st-mint-pill">
                  {locale === "ne" ? "निःशुल्क" : "Free"}
                </span>
              ) : item.annual !== null ? (
                <span
                  className={
                    item.annual >= 300 ? "st-row-val-tang" : "st-row-val-blue"
                  }
                >
                  {numberText(locale, item.annual)}
                  {locale === "ne" ? "/वर्ष" : "/yr"}
                </span>
              ) : (
                <span className="st-row-val-muted">
                  {item.decoded
                    ? locale === "ne"
                      ? "पुष्टि बाँकी"
                      : "Unconfirmed"
                    : locale === "ne"
                      ? "बाँकी"
                      : "Pending"}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const orderedEveryday = useMemo(
    () => orderEverydayCosts(everydayComplete.length ? everydayComplete : everydayEstimates),
    [everydayComplete, everydayEstimates],
  );

  return (
    <div className="st-page">
      <StitchBackRow locale={locale} />

      {/* Compact Graphic Header (Stitch BankFromPhone.html) */}
      <section aria-labelledby="page-title" className="st-cat-hero">
        <div className="st-cat-hero-media">
          <img
            src="/images/hero-mobile-bank.jpg"
            alt={
              locale === "ne"
                ? "मोबाइल बैंकिङ र क्यूआर भुक्तानीको त्रिआयामिक चित्र"
                : "Mobile banking and QR payments 3D illustration"
            }
          />
        </div>
        <div className="st-cat-hero-body">
          <div>
            <span className="st-neutral-pill">
              {locale === "ne"
                ? `${numberText(locale, decodedDetails.length)} डिकोड गरिएका बैंक · कुल ${numberText(locale, allRows.length)}`
                : `${decodedDetails.length} decoded schedules · ${allRows.length} banks total`}
            </span>
          </div>
          <h1 id="page-title">{t(locale, "intentMobileTitle")}</h1>
          <p className="st-cat-hero-desc">
            {locale === "ne"
              ? `नेपालका ${numberText(locale, allRows.length)} बैंकहरूमा वार्षिक मोबाइल बैंकिङ शुल्क, दर्ता र पिन रिसेट लागत, शुल्क स्तरअनुसार समूहबद्ध।`
              : `Annual mobile banking fees, sign-up charges, and PIN reset terms across ${allRows.length} banks in Nepal, grouped by cost tier.`}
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
              {locale === "ne" ? "सबै बैंक" : "All banks"}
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
              {locale === "ne" ? "निःशुल्क वार्षिक" : "Free annual fee"}
            </button>
          </div>
        </div>
      </section>

      {isDemo && (
        <div className="st-demo-banner">
          <span>{t(locale, "demo")}</span>
        </div>
      )}

      {(!everydayInput.atmValid ||
        !everydayInput.indiaValid ||
        !everydayInput.pinValid) && (
        <div className="st-demo-banner" role="alert">
          <span>{t(locale, "withdrawalError")}</span>
        </div>
      )}

      {/* Lowest Annual Cost Podium */}
      {top3.length > 0 && (
        <section
          aria-label={
            locale === "ne"
              ? "न्यूनतम मोबाइल बैंकिङ शुल्क"
              : "Lowest mobile banking fees"
          }
          className="st-podium-section"
        >
          <div className="st-section-head">
            <h2>
              {locale === "ne"
                ? "न्यूनतम वार्षिक शुल्क"
                : "Lowest annual cost"}
            </h2>
            <span className="st-section-meta">
              {locale === "ne" ? "डिकोड गरिएको वार्षिक शुल्क" : "Published annual fee"}
            </span>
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
                    className={
                      idx === 0 ? "st-mint-pill" : "st-neutral-pill"
                    }
                  >
                    #{numberText(locale, idx + 1)}
                  </span>
                  <span className="st-podium-figure">
                    {item.annual === 0
                      ? locale === "ne"
                        ? "निःशुल्क"
                        : "Free"
                      : `${locale === "ne" ? "रु " : "NPR "}${numberText(locale, item.annual ?? 0)}${locale === "ne" ? "/वर्ष" : "/yr"}`}
                  </span>
                </div>
                <div>
                  <h3 className="st-podium-name">{item.name}</h3>
                  <p className="st-podium-sub">
                    {item.datedLabel ?? item.product}
                    {item.isAged
                      ? locale === "ne"
                        ? " · पुरानो सूची"
                        : " · aged schedule"
                      : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Normalized & Grouped 37-Bank Mobile Directory */}
      <section
        aria-label={
          locale === "ne"
            ? "सबै ३७ बैंकको मोबाइल शुल्क"
            : "All 37 banks mobile costs"
        }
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
                placeholder={
                  locale === "ne"
                    ? `${numberText(locale, allRows.length)} बैंक खोज्नुहोस्...`
                    : `Search ${allRows.length} banks or apps...`
                }
                aria-label={
                  locale === "ne" ? "बैंक खोज्नुहोस्" : "Search banks"
                }
              />
            </div>

            <div className="st-legend-row">
              <span className="st-legend-item">
                <span className="st-tier-dot st-dot-mint" aria-hidden="true" />
                {locale === "ne" ? "निःशुल्क–१५०" : "Free–150"}
              </span>
              <span className="st-legend-item">
                <span className="st-tier-dot st-dot-blue" aria-hidden="true" />
                {locale === "ne" ? "२००–२५०" : "200–250"}
              </span>
              <span className="st-legend-item">
                <span
                  className="st-tier-dot st-dot-tangerine"
                  aria-hidden="true"
                />
                {locale === "ne" ? "३००+" : "300+"}
              </span>
            </div>
          </div>

          <div className="st-col-bar st-cols-mob">
            <span>{locale === "ne" ? "बैंक र स्रोत मिति" : "Bank & Schedule"}</span>
            <span>
              {locale === "ne" ? "दर्ता / पिन रिसेट" : "Sign-up / PIN Reset"}
            </span>
            <span className="st-text-right">
              {locale === "ne" ? "वार्षिक शुल्क (रु)" : "Annual Fee (NPR)"}
            </span>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="st-empty-card">
            {filter === "free"
              ? locale === "ne"
                ? "निःशुल्क वार्षिक शुल्क पुष्टि भएको कुनै बैंक भेटिएन।"
                : "No decoded bank schedule confirms a NPR 0 annual fee yet."
              : locale === "ne"
                ? "मिल्दो बैंक भेटिएन।"
                : "No matching banks found."}
          </div>
        ) : (
          <>
            {renderGroup(
              locale === "ne" ? "निःशुल्क · रु ०/वर्ष" : "Free · NPR 0/yr",
              "st-mint-pill",
              visible.filter((r) => r.annual === 0),
            )}
            {renderGroup(
              locale === "ne"
                ? "कम लागत · रु १५०–२५०/वर्ष"
                : "Low Cost · NPR 150–250/yr",
              "st-blue-pill",
              visible.filter(
                (r) => r.annual !== null && r.annual > 0 && r.annual <= 250,
              ),
            )}
            {renderGroup(
              locale === "ne"
                ? "सामान्य · रु ३००+/वर्ष"
                : "Standard · NPR 300+/yr",
              "st-tangerine-pill",
              visible.filter((r) => r.annual !== null && r.annual >= 300),
            )}
            {renderGroup(
              locale === "ne"
                ? "वार्षिक शुल्क पुष्टि बाँकी / संकलन नभएको"
                : "Annual fee unconfirmed / not decoded yet",
              "st-neutral-pill",
              visible.filter((r) => r.annual === null),
            )}
          </>
        )}

        <div className="st-dir-footer">
          <span className="st-dir-count">
            {locale === "ne"
              ? `${numberText(locale, filtered.length)} मध्ये ${numberText(locale, visible.length)} बैंक देखाइँदै`
              : `Showing ${visible.length} of ${filtered.length} ${filtered.length === 1 ? "bank" : "banks"}`}
          </span>
          {filtered.length > DEFAULT_VISIBLE && q.length === 0 && (
            <button
              type="button"
              className="st-toggle-btn"
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll
                ? locale === "ne"
                  ? `शीर्ष ${numberText(locale, DEFAULT_VISIBLE)} मात्र`
                  : `Show top ${DEFAULT_VISIBLE}`
                : locale === "ne"
                  ? `सबै ${numberText(locale, filtered.length)} देखाउनुहोस्`
                  : `Show all ${filtered.length}`}
            </button>
          )}
        </div>
      </section>

      {/* Folded Everyday Annual Cost Summary & Sources */}
      <div className="st-disclosure-stack">
        {orderedEveryday.length > 0 && (
          <details className="st-disclosure-card">
            <summary className="st-disclosure-summary">
              <span>
                {locale === "ne"
                  ? "दैनिक बैंकिङ वार्षिक खर्च अनुमान (१२ एटीएम निकासी + मोबाइल नवीकरण)"
                  : "Everyday annual cost estimate (12 off-us ATM withdrawals + mobile renewal)"}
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
                        ? amountText(locale, String(item.estimate.total), "NPR")
                        : t(locale, "costIncomplete")}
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
              {locale === "ne"
                ? "स्रोत मिति, अड्किएको भुक्तानी र समस्या समाधान गाइड"
                : "Evidence date notes, stuck transfers & NRB complaint guide"}
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="st-disclosure-body">
            <p className="st-cat-hero-desc" style={{ marginBottom: 14 }}>
              {locale === "ne"
                ? "हरेक बैंकको शुल्क सूचीमा बैंकले प्रकाशित गरेको वा साइटमा हेरिएको मिति मात्र देखाइन्छ। पुरानो सूची भएको बैंकलाई स्पष्ट रूपमा जनाइएको छ।"
                : "Each bank fee carries only the date its official schedule states (Published or Checked). Schedules older than 90 days are marked clearly without guessing newer amounts."}
            </p>
            <div className="st-pill-row">
              <Link href={home + "/resolve"} className="st-filter-pill st-filter-pill-sm">
                {locale === "ne"
                  ? "NRB गुनासो र समस्या समाधान"
                  : "NRB Gunaso & troubleshooting"}
              </Link>
              <Link href={home + "/methodology"} className="st-filter-pill st-filter-pill-sm">
                {t(locale, "methodology")}
              </Link>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
