import { verificationDate } from "./verification-date";
import type {
  CardScenarioInput,
  CardScenarioResult,
} from "../domain/card-scenario";
import type { TariffReading } from "../data/tariffs";
import { TariffDetails } from "./tariff-reading";
import { ChoiceField } from "./choice-field";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { digits, payouts, type Product, type Release } from "../domain/model";
import {
  depositTerms,
  editorialPicks,
  feePriorities,
  priorityQuery,
  type Priority,
} from "../domain/picks";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  productPath,
  t,
  titleFor,
  type Locale,
} from "./copy";

type Pick = ReturnType<typeof editorialPicks>["rows"][number];

export type CardScenarioData = {
  form: "virtual" | "physical";
  channel: "app" | "branch";
  reloads: number;
  payments: number;
  avgUsd: number;
  valid: boolean;
  results: CardScenarioResult[];
};

export type CardCompareRow = {
  id: string;
  name: string;
  state: string;
  readings: readonly TariffReading[];
};

export type ObservedFdRow = {
  bankId: string;
  bankName: string;
  annualRate: string;
  checkedOn: string;
  channel?: "in-person" | "mobile-app";
  source: string;
  reviewStatus: "observed-pending-review";
};

const cardFeeEvents = ["issuance", "reload", "payment", "renewal"] as const;

export function PickNote({
  row,
  locale,
  path,
  query,
  demo,
}: {
  row: Pick;
  locale: Locale;
  path: string;
  query: string;
  demo: boolean;
}) {
  const { offer, institution, evidence, value, verified } = row;
  const keyIds = new Set(row.keyCitations);
  const keySources = evidence.filter((source) => keyIds.has(source.id));
  const otherSources = evidence.filter((source) => !keyIds.has(source.id));
  const sourceLinks = (sources: Pick["evidence"]) => (
    <ul>
      {sources.map((source) => (
        <li key={source.id}>
          <Link href={path + "/sources/" + source.id + query}>
            {local(locale, source.title)}
          </Link>
        </li>
      ))}
    </ul>
  );
  const deposit = offer.product === "fixed-deposits";
  return (
    <article className="pick-note">
      {demo && (
        <span className="sample-label" title={t(locale, "demo")}>
          {t(locale, "demoShort")}
        </span>
      )}
      <div className="pick-line">
        <h3>{local(locale, institution.name)}</h3>
        <strong>
          {deposit ? (
            <>
              {numberText(locale, value, value.split(".")[1]?.length ?? 0)}
              <span className="rate-percent">%</span>
            </>
          ) : (
            amountText(locale, value)
          )}
        </strong>
        {verified && (
          <span className="pick-date">
            {t(locale, "verifiedOn")}{" "}
            <time dateTime={verified}>
              {verificationDate(locale, verified)}
            </time>
          </span>
        )}
      </div>
      {deposit ? (
        <p className="pick-condition">
          {t(
            locale,
            offer.principal.value.includeMin ? "depositFrom" : "depositAbove",
          )}{" "}
          {amountText(locale, offer.principal.value.min)}
          {" · "}
          {t(
            locale,
            offer.principal.value.includeMax ? "depositUpTo" : "depositUnder",
          )}{" "}
          {amountText(locale, offer.principal.value.max)}
        </p>
      ) : (
        offer.account.value === "yes" && (
          <p className="pick-condition">{t(locale, "accountNeeded")}</p>
        )
      )}
      <p className="pick-catch">
        <strong>{t(locale, "catch")}</strong> {local(locale, offer.catch.value)}
      </p>
      <details className="paper-disclosure">
        <summary>
          {t(locale, "viewEvidence")} <ChevronDown size={16} aria-hidden />
        </summary>
        <p>{local(locale, offer.name)}</p>
        {sourceLinks(keySources)}
        {otherSources.length > 0 && (
          <details className="paper-disclosure">
            <summary>
              {t(locale, "otherSources")} <ChevronDown size={16} aria-hidden />
            </summary>
            {sourceLinks(otherSources)}
          </details>
        )}
        {!institution.fictional && institution.officialUrl && (
          <a
            className="official-bank"
            href={institution.officialUrl}
            rel="noreferrer"
          >
            {t(locale, "official")}
          </a>
        )}
      </details>
    </article>
  );
}

function CardSources({
  locale,
  selected,
  cards,
}: {
  locale: Locale;
  selected: boolean;
  cards: CardCompareRow[];
}) {
  return (
    <section
      className="card-sources panel-card"
      id={selected ? "picks" : "fees"}
    >
      <h2>{t(locale, "decodedCardFees")}</h2>
      <details className="paper-disclosure">
        <summary>
          {t(locale, "compareCardCharges")}
          <ChevronDown size={16} aria-hidden />
        </summary>
        {cardFeeEvents.map((event) => (
          <details className="paper-disclosure" key={event}>
            <summary>
              {t(locale, event === "renewal" ? "cardRenewal" : event)}
              <ChevronDown size={16} aria-hidden />
            </summary>
            {event === "renewal" && <p>{t(locale, "renewalTiming")}</p>}
            <dl className="line-list tariff-lines">
              {cards.map(({ id, name, readings }) => {
                const reading = readings?.[0];
                if (!reading) return null;
                const fees = reading.charges.filter(
                  (charge) => charge.cardFee?.event === event,
                );
                return (
                  <div key={id}>
                    <dt>{name}</dt>
                    <dd>
                      {fees.length === 0 && t(locale, "mobileFeeUnknown")}
                      {fees.map((fee) => (
                        <div key={fee.event.en}>
                          {fee.cardFee?.scope && (
                            <small>{t(locale, fee.cardFee.scope)}</small>
                          )}
                          <span>
                            {fee.unit === "percent"
                              ? numberText(locale, fee.value) + "%"
                              : amountText(locale, fee.value, fee.unit)}
                          </span>
                          {fee.minimumUsd && (
                            <small>
                              {t(locale, "feeMinimum")}{" "}
                              {amountText(locale, fee.minimumUsd, "USD")}
                            </small>
                          )}
                        </div>
                      ))}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </details>
        ))}
      </details>
      <div className="decoded-card-list">
        {cards.map(({ id, name, readings }) => {
          const reading = readings?.[0];
          if (!reading) return null;
          return (
            <details key={id}>
              <summary>
                {name} <ChevronDown size={16} aria-hidden />
              </summary>
              <p className="pick-condition">{reading.product}</p>
              <TariffDetails tariff={reading} locale={locale} />
            </details>
          );
        })}
      </div>
    </section>
  );
}

function CardScenarioSection({
  locale,
  path,
  scenarioQuery,
  scenarioResults,
  bankNames,
}: {
  locale: Locale;
  path: string;
  scenarioQuery: {
    cform?: string;
    cchannel?: string;
    creloads?: string;
    cpayments?: string;
    cavg?: string;
  };
  scenarioResults: CardScenarioResult[];
  bankNames: Record<string, string>;
}) {
  const form: CardScenarioInput["form"] =
    scenarioQuery.cform === "physical" ? "physical" : "virtual";
  const channel: CardScenarioInput["channel"] =
    scenarioQuery.cchannel === "branch" ? "branch" : "app";
  const reloadsRaw = scenarioQuery.creloads ?? "4";
  const paymentsRaw = scenarioQuery.cpayments ?? "12";
  const avgRaw = scenarioQuery.cavg ?? "15";

  const reloadsNorm = digits(reloadsRaw).trim();
  const paymentsNorm = digits(paymentsRaw).trim();
  const avgNorm = digits(avgRaw).trim();

  const reloads = Number(reloadsNorm);
  const payments = Number(paymentsNorm);
  const avgUsd = Number(avgNorm);

  const valid =
    /^\d{1,3}$/.test(reloadsNorm) &&
    reloads <= 120 &&
    /^\d{1,3}$/.test(paymentsNorm) &&
    payments <= 500 &&
    /^\d+(?:\.\d{1,2})?$/.test(avgNorm) &&
    avgUsd >= 0 &&
    avgUsd <= 500;

  const moneyPair = (npr: number | null, usd: number | null) => {
    if (npr === null && usd === null) return t(locale, "mobileFeeUnknown");
    const parts: string[] = [];
    if (npr !== null && (npr > 0 || usd === null || usd === 0))
      parts.push(amountText(locale, String(npr), "NPR"));
    if (usd !== null && usd > 0)
      parts.push(amountText(locale, String(usd), "USD"));
    return parts.join(" + ") || amountText(locale, "0", "NPR");
  };

  return (
    <section
      className="panel-card"
      id="card-scenario"
      aria-labelledby="card-scenario-heading"
    >
      <h2 id="card-scenario-heading">{t(locale, "cardScenarioTitle")}</h2>
      <p className="editorial-meta" style={{ marginBottom: 14 }}>
        {t(locale, "cardScenarioIntro")}
      </p>
      <form className="pair-form" action={path + "#card-scenario"}>
        <label>
          {t(locale, "cardFormat")}
          <select name="cform" defaultValue={form}>
            <option value="virtual">{t(locale, "virtual")}</option>
            <option value="physical">{t(locale, "physical")}</option>
          </select>
        </label>
        <label>
          {t(locale, "channel")}
          <select name="cchannel" defaultValue={channel}>
            <option value="app">{t(locale, "app")}</option>
            <option value="branch">{t(locale, "branch")}</option>
          </select>
        </label>
        <label>
          {t(locale, "reloads")}
          <input
            name="creloads"
            inputMode="numeric"
            maxLength={3}
            defaultValue={reloadsRaw}
          />
        </label>
        <label>
          {t(locale, "cardScenarioPayments")}
          <input
            name="cpayments"
            inputMode="numeric"
            maxLength={3}
            defaultValue={paymentsRaw}
          />
        </label>
        <label>
          {t(locale, "cardScenarioAvgUsd")}
          <input
            name="cavg"
            inputMode="decimal"
            maxLength={6}
            defaultValue={avgRaw}
          />
        </label>
        <button>{t(locale, "calculateScenario")}</button>
      </form>
      {!valid ? (
        <p role="alert">{t(locale, "cardScenarioError")}</p>
      ) : (
        <div
          className="savings-scroll"
          tabIndex={0}
          role="region"
          aria-label={t(locale, "cardScenarioTitle")}
        >
          <table className="mobile-fee-table">
            <thead>
              <tr>
                <th scope="col">{t(locale, "mobileFeeBank")}</th>
                <th scope="col">{t(locale, "cardScenarioIssuance")}</th>
                <th scope="col">{t(locale, "cardScenarioReloadsTotal")}</th>
                <th scope="col">{t(locale, "cardScenarioPaymentsTotal")}</th>
                <th scope="col">{t(locale, "cardScenarioTotalLabel")}</th>
              </tr>
            </thead>
            <tbody>
              {scenarioResults.map((res) => {
                const { tariff } = res;
                return (
                  <tr key={tariff.bankId}>
                    <th scope="row">
                      <Link
                        href={moneyPath(locale) + "/banks/" + tariff.bankId}
                      >
                        {bankNames[tariff.bankId] ?? tariff.bankId}
                      </Link>
                      <small>
                        <a href={tariff.source} rel="noreferrer">
                          {local(locale, tariff.edition)} · {tariff.section}
                        </a>
                      </small>
                      <small>{local(locale, tariff.note)}</small>
                    </th>
                    <td>{moneyPair(res.issuanceNpr, res.issuanceUsd)}</td>
                    <td>{moneyPair(res.reloadsNpr, res.reloadsUsd)}</td>
                    <td>
                      {res.paymentsUsd === null
                        ? t(locale, "mobileFeeUnknown")
                        : amountText(locale, String(res.paymentsUsd), "USD")}
                    </td>
                    <td>
                      {res.incomplete
                        ? t(locale, "costIncomplete")
                        : moneyPair(res.totalNpr, res.totalUsd)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <details className="paper-disclosure" style={{ marginTop: 16 }}>
        <summary>
          {t(locale, "nrbCardRulesTitle")} <ChevronDown size={16} aria-hidden />
        </summary>
        <ul className="checklist-list">
          <li>{t(locale, "nrbOneCardRule")}</li>
          <li>{t(locale, "nrbSwitchCardRule")}</li>
          <li>{t(locale, "nrbEducationRule")}</li>
        </ul>
      </details>
    </section>
  );
}

export function CategoryGuide({
  locale,
  product,
  choice,
  releaseKind,
  releaseRevoked,
  results,
  notices,
  noticeBanks,
  observed,
  cardRows,
  scenarioQuery,
  scenarioResults,
  bankNames,
  unavailable,
}: {
  locale: Locale;
  product: Product;
  choice: Priority | null;
  releaseKind: Release["kind"];
  releaseRevoked: boolean;
  results: { leaders: Pick[]; rows: Pick[] } | null;
  notices: { bank: string; effective: string; rate: string }[] | null;
  noticeBanks?: Record<string, { name: string; url: string }>;
  observed?: ObservedFdRow[];
  cardRows?: CardCompareRow[];
  scenarioQuery?: {
    cform?: string;
    cchannel?: string;
    creloads?: string;
    cpayments?: string;
    cavg?: string;
  };
  scenarioResults?: CardScenarioResult[];
  bankNames?: Record<string, string>;
  unavailable: boolean;
}) {
  const path = productPath(locale, product);
  const deposit = product === "fixed-deposits";
  const query = priorityQuery(choice);
  const rows = results ? results.rows : [];
  const first = rows[0];
  const tied = results ? results.leaders : [];
  const alternatives = rows.slice(tied.length);
  const renderPick = (row: Pick) => (
    <PickNote
      key={row.offer.id}
      row={row}
      locale={locale}
      path={path}
      query={query}
      demo={releaseKind === "demo"}
    />
  );
  const form = (
    <form action={path + "#picks"} className="priority-form guide-form">
      {deposit ? (
        <>
          <ChoiceField
            name="term"
            label={t(locale, "term")}
            value={choice?.product === "fixed-deposits" ? choice.term : 12}
            options={depositTerms.map((term) => [
              term,
              numberText(locale, term) + " " + t(locale, "months"),
            ])}
          />
          <ChoiceField
            name="payout"
            label={t(locale, "payout")}
            value={
              choice?.product === "fixed-deposits" ? choice.payout : "maturity"
            }
            options={payouts.map((payout) => [payout, t(locale, payout)])}
          />
        </>
      ) : (
        <>
          <ChoiceField
            name="fee"
            label={t(locale, "chooseFee")}
            value={choice?.product === "dollar-cards" ? choice.fee : "issuance"}
            options={feePriorities.map((fee) => [
              fee,
              t(
                locale,
                fee === "issuance"
                  ? fee
                  : fee === "app"
                    ? "appFee"
                    : "branchFee",
              ),
            ])}
          />
          <ChoiceField
            name="form"
            label={t(locale, "cardFormat")}
            value={choice?.product === "dollar-cards" ? choice.form : "virtual"}
            options={[
              ["virtual", t(locale, "virtual")],
              ["physical", t(locale, "physical")],
            ]}
          />
        </>
      )}
      {deposit && (
        <p className="rate-review-note">{t(locale, "rankedRateAge")}</p>
      )}
      <button type="submit">
        {t(locale, deposit ? "compareDeposits" : "compareCardFees")}
      </button>
    </form>
  );
  return (
    <div className="paper-guide container">
      <h1>{t(locale, titleFor(product))}</h1>
      <div className="guide-split">
        <section className="catch-paper">
          <h2>{t(locale, "catch")}</h2>
          <p>{t(locale, deposit ? "depositCatchLead" : "cardCatchLead")}</p>
        </section>
        {!choice && deposit ? (
          <div className="priority-sheet panel-card" style={{ marginTop: 0 }}>
            {form}
          </div>
        ) : (
          <details
            className="priority-sheet panel-card"
            style={{ marginTop: 0 }}
          >
            <summary>
              {t(locale, choice ? "changePriority" : "guideOptions")}{" "}
              <ChevronDown size={16} aria-hidden />
            </summary>
            {form}
          </details>
        )}
      </div>

      {!deposit && !first && cardRows && (
        <>
          <CardSources
            locale={locale}
            selected={choice !== null}
            cards={cardRows}
          />
          <CardScenarioSection
            locale={locale}
            path={path}
            scenarioQuery={scenarioQuery ?? {}}
            scenarioResults={scenarioResults ?? []}
            bankNames={bankNames ?? {}}
          />
        </>
      )}

      {results && choice && (deposit || first) && (
        <section className="paper-picks panel-card" id="picks">
          <h2>
            {t(
              locale,
              !first
                ? notices
                  ? "publishedRates"
                  : "yourOptions"
                : choice.product === "fixed-deposits"
                  ? "highestRate"
                  : "lowestFee",
            )}
          </h2>
          <p className="pick-condition">
            {choice.product === "fixed-deposits"
              ? [
                  numberText(locale, choice.term) + " " + t(locale, "months"),
                  ...(notices ? [] : [t(locale, choice.payout)]),
                  "NPR",
                ].join(" · ")
              : [
                  t(locale, choice.form),
                  t(
                    locale,
                    choice.fee === "issuance"
                      ? "issuance"
                      : choice.fee === "app"
                        ? "appFee"
                        : "branchFee",
                  ),
                ].join(" · ")}
            {" · "}
            {t(locale, "individual")}
          </p>
          {releaseKind === "demo" && (
            <p className="demo-banner">{t(locale, "demo")}</p>
          )}
          {first ? (
            <>
              {tied.map(renderPick)}
              {alternatives.length > 0 && (
                <section className="runners">
                  <h3>{t(locale, "otherOptions")}</h3>
                  {alternatives.slice(0, 2).map(renderPick)}
                  {alternatives.length > 2 && (
                    <details className="paper-disclosure">
                      <summary>
                        {t(locale, "moreOptions")}{" "}
                        <ChevronDown size={16} aria-hidden />
                      </summary>
                      {alternatives.slice(2).map(renderPick)}
                    </details>
                  )}
                </section>
              )}
            </>
          ) : notices ? (
            <div
              aria-label={t(locale, "publishedRates")}
              className="published-options"
            >
              {notices.length ? (
                <>
                  <dl className="line-list">
                    {notices.map(({ bank, effective, rate }) => {
                      const value = rate.slice(0, -1);
                      const entry = noticeBanks?.[bank];
                      return (
                        <div key={bank}>
                          <dt>
                            <a href={entry?.url} rel="noreferrer">
                              {entry?.name ?? bank}
                            </a>
                            <time dateTime={effective}>{effective}</time>
                          </dt>
                          <dd>
                            {numberText(
                              locale,
                              value,
                              value.split(".")[1]?.length ?? 0,
                            )}
                            %
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  <p className="pick-condition">
                    {t(locale, "publishedRatesScope")}
                  </p>
                </>
              ) : (
                <p>{t(locale, "noBankNotices")}</p>
              )}
            </div>
          ) : (
            <p className="empty-note">
              {t(
                locale,
                unavailable
                  ? "unavailablePicks"
                  : releaseRevoked
                    ? "revoked"
                    : "noVerifiedPicks",
              )}
            </p>
          )}
        </section>
      )}

      {deposit && observed && observed.length > 0 && !first && (
        <section className="panel-card" aria-labelledby="observed-fd-heading">
          <div className="panel-header-row">
            <h2 id="observed-fd-heading">{t(locale, "observedRatesTitle")}</h2>
            <span className="status-pill status-pill-observed">
              {numberText(locale, observed.length)}{" "}
              {locale === "ne" ? "हरफ" : "rows"}
            </span>
          </div>
          <p className="editorial-meta" style={{ marginBottom: 14 }}>
            {t(locale, "observedRatesNote")}
          </p>
          <div className="table-scroll">
            <table className="mobile-fee-table">
              <thead>
                <tr>
                  <th scope="col">{t(locale, "mobileFeeBank")}</th>
                  <th scope="col">{t(locale, "annualRate")}</th>
                  <th scope="col">
                    {locale === "ne" ? "निक्षेप माध्यम" : "Deposit channel"}
                  </th>
                  <th scope="col">{t(locale, "checkedLabel")}</th>
                </tr>
              </thead>
              <tbody>
                {observed.map((row, idx) => (
                  <tr key={row.bankId + ":" + (row.channel ?? "") + ":" + idx}>
                    <th scope="row">
                      <Link href={moneyPath(locale) + "/banks/" + row.bankId}>
                        {row.bankName}
                      </Link>
                    </th>
                    <td>{numberText(locale, row.annualRate, 2)}%</td>
                    <td>
                      {row.channel ?? (locale === "ne" ? "मानक" : "Standard")}
                    </td>
                    <td>
                      <a href={row.source} rel="noreferrer">
                        {verificationDate(locale, row.checkedOn)}{" "}
                        <ArrowUpRight size={14} aria-hidden />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {deposit && (
        <p style={{ marginTop: 18 }}>
          <Link
            className="trust-link"
            href={moneyPath(locale) + "/resolve#fd-premature"}
          >
            {t(locale, "fdPrematureTitle")} →
          </Link>
        </p>
      )}
    </div>
  );
}
