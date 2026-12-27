import Decimal from "decimal.js-light";
import type { DollarCardScenarioTariff } from "../data/dollar-card-scenarios.ts";
import { rankTied } from "./ranking.ts";

const D = Decimal.clone({ precision: 48, rounding: Decimal.ROUND_HALF_UP });
// Money arithmetic is exact, as in the deposit engine: round half-up to cents
const cents = (value: Decimal) => value.toDecimalPlaces(2, D.ROUND_HALF_UP);
const exact = (value: number) => new D(String(value));

export type CardScenarioInput = {
  form: "virtual" | "physical";
  channel: "app" | "branch";
  reloads: number;
  payments: number;
  avgUsd: number;
};

export type CardScenarioEvent = "issuance" | "reload" | "payment";

export type CardScenarioResult = {
  tariff: DollarCardScenarioTariff;
  issuanceNpr: number | null;
  issuanceUsd: number | null;
  reloadsNpr: number | null;
  reloadsUsd: number | null;
  paymentsNpr: number;
  paymentsUsd: number | null;
  // Issuance and reload fees together, per currency. Each stays null while an
  // applicable fee is unlisted.
  flatNpr: number | null;
  flatUsd: number | null;
  totalNpr: number | null;
  totalUsd: number | null;
  incomplete: boolean;
  // Events whose applicable fee the tariff does not list.
  missing: CardScenarioEvent[];
  // Currency of the total once every fee is known. It stays null while the
  // estimate is incomplete or split between NPR and USD, which are never
  // converted into each other.
  unit: "NPR" | "USD" | null;
  // Currency of the flat issuance and reload fees for this form and channel.
  pricedIn: "NPR" | "USD" | null;
};

export function evaluateCardScenario(
  tariff: DollarCardScenarioTariff,
  input: CardScenarioInput,
): CardScenarioResult {
  if (
    !Number.isSafeInteger(input.reloads) ||
    input.reloads < 0 ||
    input.reloads > 120
  )
    throw new RangeError("Invalid reload count");
  if (
    !Number.isSafeInteger(input.payments) ||
    input.payments < 0 ||
    input.payments > 500
  )
    throw new RangeError("Invalid payment count");
  if (!Number.isFinite(input.avgUsd) || input.avgUsd < 0 || input.avgUsd > 500)
    throw new RangeError("Invalid payment amount");

  const iss =
    input.form === "virtual"
      ? tariff.issuance.virtual
      : tariff.issuance.physical;
  const issuanceNpr = iss ? (iss.unit === "NPR" ? iss.amount : 0) : null;
  const issuanceUsd = iss
    ? cents(
        exact(iss.unit === "USD" ? iss.amount : 0).plus(
          tariff.issuance.extraSetupUsd ?? 0,
        ),
      ).toNumber()
    : null;

  // The tariff may state a free first load on issuance or on the reloads.
  const freeFirstLoad =
    tariff.reload.freeFirstLoad || tariff.issuance.includesFirstLoad === true;
  const billableReloads =
    input.reloads === 0
      ? 0
      : freeFirstLoad
        ? Math.max(0, input.reloads - 1)
        : input.reloads;

  const rel =
    input.channel === "app" ? tariff.reload.app : tariff.reload.branch;
  const reloadCost = (unit: "NPR" | "USD") =>
    billableReloads === 0
      ? 0
      : rel
        ? rel.unit === unit
          ? cents(exact(rel.amount).times(billableReloads)).toNumber()
          : 0
        : null;
  const reloadsNpr = reloadCost("NPR");
  const reloadsUsd = reloadCost("USD");

  // A flat NPR fee applies to every payment. An undeclared one is not a charge.
  const paymentsNpr = cents(
    exact(tariff.payment.flatNpr ?? 0).times(input.payments),
  ).toNumber();

  let paymentsUsd: number | null = null;
  if (input.payments === 0) {
    paymentsUsd = 0;
  } else if (tariff.payment.percent !== null) {
    const rawPerPayment = exact(input.avgUsd)
      .times(tariff.payment.percent)
      .div(100);
    const minimum =
      tariff.payment.minimumUsd != null
        ? exact(tariff.payment.minimumUsd)
        : null;
    const effectivePerPayment =
      minimum && minimum.gt(rawPerPayment) ? minimum : rawPerPayment;
    paymentsUsd = cents(effectivePerPayment.times(input.payments)).toNumber();
  }

  const flatNpr =
    issuanceNpr === null || reloadsNpr === null
      ? null
      : cents(exact(issuanceNpr).plus(reloadsNpr)).toNumber();
  const flatUsd =
    issuanceUsd === null || reloadsUsd === null
      ? null
      : cents(exact(issuanceUsd).plus(reloadsUsd)).toNumber();
  const totalNpr =
    flatNpr === null
      ? null
      : cents(exact(flatNpr).plus(paymentsNpr)).toNumber();
  const totalUsd =
    flatUsd === null || paymentsUsd === null
      ? null
      : cents(exact(flatUsd).plus(paymentsUsd)).toNumber();

  const missing: CardScenarioEvent[] = [];
  if (issuanceNpr === null) missing.push("issuance");
  if (reloadsNpr === null) missing.push("reload");
  if (paymentsUsd === null) missing.push("payment");

  const flatUnits = new Set<string>();
  for (const fee of [iss, rel]) if (fee) flatUnits.add(fee.unit);
  if (tariff.payment.flatNpr) flatUnits.add("NPR");
  const pricedIn = flatUnits.has("NPR")
    ? "NPR"
    : flatUnits.has("USD")
      ? "USD"
      : null;
  const unit =
    totalNpr === null || totalUsd === null
      ? null
      : totalUsd === 0
        ? "NPR"
        : totalNpr === 0
          ? "USD"
          : null;

  return {
    tariff,
    issuanceNpr,
    issuanceUsd,
    reloadsNpr,
    reloadsUsd,
    paymentsNpr,
    paymentsUsd,
    flatNpr,
    flatUsd,
    totalNpr,
    totalUsd,
    incomplete: totalNpr === null || totalUsd === null,
    missing,
    unit,
    pricedIn,
  };
}

// The fees that are known, in the currency the card is priced in. Null while
// an unlisted fee hides them. A card priced in USD has no NPR fees to report:
// that absence is not a zero cost.
export function knownCardFees(
  row: Pick<
    CardScenarioResult,
    "pricedIn" | "flatNpr" | "flatUsd" | "totalNpr" | "totalUsd"
  >,
): { amount: number; currency: "NPR" | "USD" } | null {
  const currency = row.pricedIn === "USD" ? "USD" : "NPR";
  const amount =
    currency === "USD" ? (row.totalUsd ?? row.flatUsd) : row.totalNpr;
  return amount === null ? null : { amount, currency };
}

// What may be shown for two native components of one fee. A null component is
// unconfirmed, so the pair yields nothing instead of a zero in the other
// currency. A fee that is zero in both is reported in `zeroUnit`.
export function confirmedMoney(
  npr: number | null,
  usd: number | null,
  zeroUnit: "NPR" | "USD" = "NPR",
): { amount: number; currency: "NPR" | "USD" }[] | null {
  if (npr === null || usd === null) return null;
  const parts: { amount: number; currency: "NPR" | "USD" }[] = [];
  if (npr > 0) parts.push({ amount: npr, currency: "NPR" });
  if (usd > 0) parts.push({ amount: usd, currency: "USD" });
  return parts.length > 0 ? parts : [{ amount: 0, currency: zeroUnit }];
}

// Estimates are listed complete in NPR, then complete in USD, then complete in
// both, then incomplete, each from the lowest known amount. Only the first
// group carries ranks and the lead, and only with two or more members: NPR is
// never converted to USD, so no other pair of estimates can be ordered.
export function orderCardScenarios<T extends CardScenarioResult>(
  results: readonly T[],
) {
  const group = (row: CardScenarioResult) =>
    row.unit === "NPR" ? 0 : row.unit === "USD" ? 1 : row.incomplete ? 3 : 2;
  const known = (row: CardScenarioResult) =>
    knownCardFees(row)?.amount ?? Infinity;
  const rows = results
    .map((row, index) => ({ row, index }))
    .sort(
      (a, b) =>
        group(a.row) - group(b.row) ||
        known(a.row) - known(b.row) ||
        (a.row.totalUsd ?? 0) - (b.row.totalUsd ?? 0) ||
        a.index - b.index,
    )
    .map((entry) => entry.row);
  const compared = rows.filter((row) => row.unit === "NPR");
  return {
    rows,
    ...rankTied(
      compared,
      (row) => row.totalNpr ?? Number.MAX_SAFE_INTEGER,
      (row) => row.tariff.bankId,
    ),
  };
}
