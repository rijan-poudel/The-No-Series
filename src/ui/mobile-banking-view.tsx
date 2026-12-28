"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { TariffReading } from "../data/tariffs";
import {
  everydayTariffs,
  type EverydayTariff,
} from "../data/everyday-tariffs";
import { BankMonogram } from "./bank-avatar";
import { amountText, moneyPath, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";
import {
  EditorialHeader,
  StitchButton,
  StitchDemoBanner,
  StitchEmptyState,
  StitchPage,
} from "./stitch-primitives";

export type MobileDecodedBank = {
  id: string;
  name: string;
  kind: "commercial" | "development";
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
  initialView,
  decodedDetails,
  missingBanks,
  everydayInput,
  everydayEstimates,
  everydayComplete,
  allBanks,
  selectedBankId,
  releaseKind,
}: {
  initialView: "mobile" | "everyday";
  decodedDetails: MobileDecodedBank[];
  missingBanks: { id: string; name: string; kind: "commercial" | "development" }[];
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
  const [activeClass, setActiveClass] = useState<
    "all" | "commercial" | "development"
  >("all");
  const [feeTier, setFeeTier] = useState<
    "all" | "free" | "low" | "higher" | "pending"
  >("all");
  const [sortBy, setSortBy] = useState<"annual" | "name">("annual");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const isDemo = releaseKind === "demo";

  type MobileRow = {
    id: string;
    name: string;
    kind: "commercial" | "development";
    product: string;
    decoded: boolean;
    annual: number | null;
    signup: number | null;
    pinResetText: string;
    edition: string | null;
    checkedOn: string | undefined;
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
      const pinCharges = charges.filter(
        (c) => c.pinResetChannel && c.unit === "NPR",
      );
      const curatedAnnual =
        everydayTariffs[item.id as keyof typeof everydayTariffs]
          ?.mobileAnnualNpr ?? null;
      const pinResetText = pinCharges.length
        ? pinCharges
            .map((pc) => {
              const amt =
                Number(pc.value) === 0
                  ? "Free"
                  : amountText(pc.value, "NPR");
              if (pinCharges.length > 1) {
                const ch =
                  pc.pinResetChannel === "self-service"
                    ? "Self"
                    : pc.pinResetChannel === "branch"
                      ? "Branch"
                      : "Reset";
                return `${ch}: ${amt}`;
              }
              return amt;
            })
            .join(" · ")
        : "Unconfirmed";
      return {
        id: item.id,
        name: item.name,
        kind: item.kind,
        product: item.reading.product,
        decoded: true,
        annual: annualCharge ? Number(annualCharge.value) : curatedAnnual,
        signup: signupCharge ? Number(signupCharge.value) : null,
        pinResetText,
        edition: item.reading.edition ?? null,
        checkedOn: item.reading.checkedOn,
      };
    });

    const missing: MobileRow[] = missingBanks.map((m) => ({
      id: m.id,
      name: m.name,
      kind: m.kind,
      product: "Schedule not yet decoded",
      decoded: false,
      annual: null,
      signup: null,
      pinResetText: "—",
      edition: null,
      checkedOn: undefined,
    }));

    return [...decoded, ...missing];
  }, [decodedDetails, missingBanks]);

  const commercialCount = allRows.filter((r) => r.kind === "commercial").length;
  const devCount = allRows.filter((r) => r.kind === "development").length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allRows.filter((r) => {
      if (activeClass !== "all" && r.kind !== activeClass) return false;
      if (feeTier === "free" && r.annual !== 0) return false;
      if (feeTier === "low" && !(r.annual !== null && r.annual > 0 && r.annual <= 250)) {
        return false;
      }
      if (feeTier === "higher" && !(r.annual !== null && r.annual > 250)) {
        return false;
      }
      if (feeTier === "pending" && r.annual !== null) return false;
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.product.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (a.annual !== null && b.annual !== null) {
        if (a.annual !== b.annual) return a.annual - b.annual;
        return a.name.localeCompare(b.name);
      }
      if (a.annual !== null) return -1;
      if (b.annual !== null) return 1;
      if (a.decoded !== b.decoded) return a.decoded ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [allRows, activeClass, feeTier, query, sortBy]);

  const top3 = useMemo(() => {
    return allRows
      .filter(
        (r) =>
          (activeClass === "all" || r.kind === activeClass) &&
          r.annual !== null,
      )
      .sort((a, b) => (a.annual as number) - (b.annual as number))
      .slice(0, 3);
  }, [allRows, activeClass]);

  const visible =
    showAll || query.trim().length > 0
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  const orderedEveryday = useMemo(() => {
    const list = everydayComplete.length ? everydayComplete : everydayEstimates;
    return list.slice().sort((a, b) => {
      if (a.estimate.total !== null && b.estimate.total !== null) {
        return a.estimate.total - b.estimate.total;
      }
      if (a.estimate.total !== null) return -1;
      if (b.estimate.total !== null) return 1;
      return a.bank.name.localeCompare(b.bank.name);
    });
  }, [everydayComplete, everydayEstimates]);

  return (
    <StitchPage
      backHref={home}
      demoBanner={isDemo ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader
        title="Bank from my phone"
        meta={`${decodedDetails.length} decoded · ${allRows.length} banks`}
        right={
          <p className="st-rule-note">IPS transfer: NPR 10 flat across banks</p>
        }
      />

      {(!everydayInput.atmValid ||
        !everydayInput.indiaValid ||
        !everydayInput.pinValid) && (
        <div role="alert" className="st-notice-banner">
          Enter a whole number for ATM withdrawals and PIN resets.
        </div>
      )}

      {top3.length > 0 && (
        <section aria-label="Lowest annual mobile fees" className="st-top3-strip">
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
                    {item.signup === 0
                      ? "Free sign-up"
                      : item.signup !== null
                        ? `Sign-up ${numberText(item.signup)}`
                        : item.product}
                  </p>
                </div>
              </div>
              <span
                className={`st-top3-val${item.annual === 0 ? " st-top3-val-mint" : ""}`}
              >
                {item.annual === 0 ? "Free" : `${numberText(item.annual!)}/yr`}
              </span>
            </Link>
          ))}
        </section>
      )}

      <section aria-label="Mobile banking directory" className="st-dir-surface">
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
              placeholder="Search banks..."
              aria-label="Search mobile banking tariffs"
            />
          </div>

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
              All {allRows.length}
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

          <select
            className="st-select"
            aria-label="Filter by annual fee"
            value={feeTier}
            onChange={(e) => {
              setFeeTier(e.target.value as typeof feeTier);
              setShowAll(false);
            }}
          >
            <option value="all">All fees</option>
            <option value="free">Free</option>
            <option value="low">Up to NPR 250/yr</option>
            <option value="higher">Over NPR 250/yr</option>
            <option value="pending">Unconfirmed</option>
          </select>

          <select
            className="st-select"
            aria-label="Sort banks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="annual">Lowest annual fee</option>
            <option value="name">A – Z</option>
          </select>
        </div>

        <div className="st-col-head st-cols-mob" aria-hidden="true">
          <span>Bank</span>
          <span>Sign-up</span>
          <span>PIN reset</span>
          <span className="st-text-right">Annual fee</span>
        </div>

        {visible.length === 0 ? (
          <StitchEmptyState
            title="No banks match your filters"
            description="Try clearing your search or choosing another fee tier."
          />
        ) : (
          <div>
            {visible.map((item) => (
              <div className="st-row st-cols-mob" key={item.id}>
                <div className="st-row-bank-cell">
                  <div className="st-row-bank-main">
                    <BankMonogram
                      id={item.id}
                      name={item.name}
                      tone={
                        item.annual === 0
                          ? "mint"
                          : item.annual !== null && item.annual > 250
                            ? "tangerine"
                            : item.annual !== null
                              ? "blue"
                              : "neutral"
                      }
                    />
                    <div className="st-row-bank-copy">
                      <Link
                        href={`${home}/banks/${item.id}`}
                        className="st-row-bank-link"
                      >
                        {item.name}
                      </Link>
                      <span className="st-row-sub">
                        {item.product}
                        {item.checkedOn && (
                          <RecheckNote
                            checkedOn={item.checkedOn}
                            kind="tariff"
                          />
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
                  <span className="st-row-mobile-label">Sign-up</span>
                  <span>
                    {item.signup === 0
                      ? "Free"
                      : item.signup !== null
                        ? amountText(String(item.signup), "NPR")
                        : "—"}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">PIN reset</span>
                  <span>{item.pinResetText}</span>
                </div>

                <div className="st-only-desktop st-text-right">
                  {item.annual === 0 ? (
                    <span className="st-val-mint">Free</span>
                  ) : item.annual !== null ? (
                    <span
                      className={
                        item.annual > 250 ? "st-val-tangerine" : "st-val-blue"
                      }
                    >
                      {numberText(item.annual)}/yr
                    </span>
                  ) : (
                    <span className="st-val-muted">
                      {item.decoded ? "Unconfirmed" : "Pending"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="st-dir-bar-foot">
          <span>
            Showing {visible.length} of {filtered.length} banks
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

      {orderedEveryday.length > 0 && (
        <details
          id="everyday"
          className="st-disclosure"
          open={Boolean(selectedBankId) || initialView === "everyday"}
        >
          <summary className="st-disclosure-sum">
            <span>
              Everyday annual cost estimate ({orderedEveryday.length}{" "}
              {orderedEveryday.length === 1 ? "bank" : "banks"})
            </span>
            <ChevronDown
              size={18}
              className="st-disclosure-chev"
              aria-hidden="true"
            />
          </summary>
          <div className="st-disclosure-body">
            <form
              action={`${home}/mobile-banking#everyday`}
              className="st-form-grid st-form-grid-4"
              style={{ marginTop: 12, marginBottom: 14 }}
            >
              <input type="hidden" name="view" value="everyday" />
              <label className="st-field">
                <span>Bank</span>
                <select name="bank" defaultValue={selectedBankId ?? ""}>
                  <option value="">All covered banks</option>
                  {allBanks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="st-field">
                <span>Nepal ATM / yr</span>
                <input
                  name="atm"
                  inputMode="numeric"
                  defaultValue={everydayInput.atmRaw}
                />
              </label>
              <label className="st-field">
                <span>India ATM / yr</span>
                <input
                  name="india"
                  inputMode="numeric"
                  defaultValue={everydayInput.indiaRaw}
                />
              </label>
              <label className="st-field">
                <span>PIN resets / yr</span>
                <input
                  name="pin"
                  inputMode="numeric"
                  defaultValue={everydayInput.pinRaw}
                />
              </label>
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div className="st-inline-links">
                  <label className="st-check-row">
                    <input
                      type="checkbox"
                      name="mobile"
                      value="yes"
                      defaultChecked={everydayInput.mobile}
                    />
                    <span>Mobile renewal</span>
                  </label>
                  <label className="st-check-row">
                    <input
                      type="checkbox"
                      name="debit"
                      value="yes"
                      defaultChecked={everydayInput.debit}
                    />
                    <span>Debit card</span>
                  </label>
                  <label className="st-check-row">
                    <input
                      type="checkbox"
                      name="ecom"
                      value="yes"
                      defaultChecked={everydayInput.ecom}
                    />
                    <span>E-commerce</span>
                  </label>
                </div>
                <StitchButton variant="primary" size="sm">
                  Calculate
                </StitchButton>
              </div>
            </form>

            <p className="st-card-meta">
              {everydayInput.atmCount} Nepal ATM · {everydayInput.indiaCount}{" "}
              India ATM · {everydayInput.pinCount} PIN resets
              {everydayInput.mobile ? " · Mobile renewal" : ""}
              {everydayInput.debit ? " · Debit card" : ""}
              {everydayInput.ecom ? " · E-commerce" : ""}
            </p>
            <dl className="st-kv-list" style={{ marginTop: 8 }}>
              {orderedEveryday.map((item) => (
                <div className="st-kv-row" key={item.bank.id}>
                  <dt>
                    <Link href={`${home}/banks/${item.bank.id}`}>
                      {item.bank.name}
                    </Link>
                  </dt>
                  <dd>
                    {item.estimate.total !== null
                      ? amountText(String(item.estimate.total), "NPR")
                      : t("mobileFeeUnknown")}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="st-card-meta" style={{ marginTop: 12 }}>
              Stuck transfer or wrong deduction?{" "}
              <Link href={`${home}/resolve`} className="st-link-blue">
                Problems &amp; NRB Gunaso
              </Link>
            </p>
          </div>
        </details>
      )}
    </StitchPage>
  );
}
