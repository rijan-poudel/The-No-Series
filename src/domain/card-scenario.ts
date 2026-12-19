import Decimal from "decimal.js-light";
import type { DollarCardScenarioTariff } from "../data/dollar-card-scenarios.ts";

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

export type CardScenarioResult = {
  tariff: DollarCardScenarioTariff;
  issuanceNpr: number | null;
  issuanceUsd: number | null;
  reloadsNpr: number | null;
  reloadsUsd: number | null;
  paymentsUsd: number | null;
  totalNpr: number | null;
  totalUsd: number | null;
  incomplete: boolean;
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

  const billableReloads =
    input.reloads === 0
      ? 0
      : tariff.reload.freeFirstLoad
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

  const totalNpr =
    issuanceNpr === null || reloadsNpr === null
      ? null
      : cents(exact(issuanceNpr).plus(reloadsNpr)).toNumber();
  const totalUsd =
    issuanceUsd === null || reloadsUsd === null || paymentsUsd === null
      ? null
      : cents(exact(issuanceUsd).plus(reloadsUsd).plus(paymentsUsd)).toNumber();

  return {
    tariff,
    issuanceNpr,
    issuanceUsd,
    reloadsNpr,
    reloadsUsd,
    paymentsUsd,
    totalNpr,
    totalUsd,
    incomplete: totalNpr === null || totalUsd === null,
  };
}
