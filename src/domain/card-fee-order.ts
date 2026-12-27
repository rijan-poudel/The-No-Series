import { rankTied } from "./ranking.ts";

// One published card fee with its unit, such as NPR 500, USD 10 or 1.5%.
export type FlatCardFee = { unit: string; value: string };

// Published fees compare only within their unit: NPR is never converted to USD,
// and a percentage needs a payment amount to become an amount. A published zero
// is the one exception, because no fee for the same event can be lower.
export function orderFlatCardFees<T>(
  rows: readonly T[],
  feeOf: (row: T) => FlatCardFee,
  idOf: (row: T) => string,
  // Unit to compare when amounts and a percentage share one event.
  preferUnit?: string,
) {
  const amountOf = (row: T) => Number(feeOf(row).value);
  const units = [
    ...new Set(
      rows.filter((row) => amountOf(row) > 0).map((row) => feeOf(row).unit),
    ),
  ];
  const unit = preferUnit ?? (units.includes("NPR") ? "NPR" : units[0]);
  // Tier 0 is a published zero, 1 the compared unit and 2 any other unit.
  // A value that is not a number is never compared.
  const tierOf = (row: T) => {
    const amount = amountOf(row);
    if (!Number.isFinite(amount)) return 2;
    if (amount === 0) return 0;
    return feeOf(row).unit === unit ? 1 : 2;
  };
  const ordered = rows
    .map((row, index) => ({ row, index }))
    .sort(
      (a, b) =>
        tierOf(a.row) - tierOf(b.row) ||
        amountOf(a.row) - amountOf(b.row) ||
        a.index - b.index,
    )
    .map((entry) => entry.row);
  const compared = ordered.filter((row) => tierOf(row) !== 2);
  return {
    rows: ordered,
    // The zeros and the compared unit, once at least two fees can be compared.
    compared: compared.length >= 2 ? compared : [],
    ...rankTied(compared, amountOf, idOf),
  };
}
