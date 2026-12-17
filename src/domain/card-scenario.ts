import type { DollarCardScenarioTariff } from "../data/dollar-card-scenarios.ts";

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
    ? (iss.unit === "USD" ? iss.amount : 0) +
      (tariff.issuance.extraSetupUsd ?? 0)
    : null;

  const billableReloads =
    input.reloads === 0
      ? 0
      : tariff.reload.freeFirstLoad
        ? Math.max(0, input.reloads - 1)
        : input.reloads;

  const rel =
    input.channel === "app" ? tariff.reload.app : tariff.reload.branch;
  const reloadsNpr =
    billableReloads === 0
      ? 0
      : rel
        ? rel.unit === "NPR"
          ? rel.amount * billableReloads
          : 0
        : null;
  const reloadsUsd =
    billableReloads === 0
      ? 0
      : rel
        ? rel.unit === "USD"
          ? rel.amount * billableReloads
          : 0
        : null;

  let paymentsUsd: number | null = null;
  if (input.payments === 0) {
    paymentsUsd = 0;
  } else if (tariff.payment.percent !== null) {
    const rawPerPayment = (input.avgUsd * tariff.payment.percent) / 100;
    const effectivePerPayment =
      tariff.payment.minimumUsd != null
        ? Math.max(rawPerPayment, tariff.payment.minimumUsd)
        : rawPerPayment;
    paymentsUsd = Number((effectivePerPayment * input.payments).toFixed(2));
  }

  const totalNpr =
    issuanceNpr === null || reloadsNpr === null
      ? null
      : issuanceNpr + reloadsNpr;
  const totalUsd =
    issuanceUsd === null || reloadsUsd === null || paymentsUsd === null
      ? null
      : Number((issuanceUsd + reloadsUsd + paymentsUsd).toFixed(2));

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
