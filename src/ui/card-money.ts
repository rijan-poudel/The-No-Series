import {
  confirmedMoney,
  knownCardFees,
  type CardScenarioResult,
} from "../domain/card-scenario";
import { amountText, t, type Locale } from "./copy";

// Two native amounts side by side, or the unconfirmed label when either
// component is unknown.
export function cardMoneyPair(
  locale: Locale,
  npr: number | null,
  usd: number | null,
  zeroUnit: "NPR" | "USD" = "NPR",
) {
  const parts = confirmedMoney(npr, usd, zeroUnit);
  if (parts === null) return t(locale, "mobileFeeUnknown");
  return parts
    .map((part) => amountText(locale, String(part.amount), part.currency))
    .join(" + ");
}

// The fees that are known for an estimate, in the currency the card is priced
// in. Null while an unlisted fee hides them.
export function cardKnownFees(
  locale: Locale,
  result: Pick<
    CardScenarioResult,
    "pricedIn" | "flatNpr" | "flatUsd" | "totalNpr" | "totalUsd"
  >,
) {
  const fee = knownCardFees(result);
  return fee === null
    ? null
    : amountText(locale, String(fee.amount), fee.currency);
}
