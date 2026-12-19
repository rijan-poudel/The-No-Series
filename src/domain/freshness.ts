import { methodology } from "./methodology.ts";

/** A rate notice is valid for a shorter window than a fee schedule or term. */
export type EvidenceKind = "rate" | "tariff";
export type Freshness = "current" | "due-for-recheck" | "undated";

const dayMs = 86_400_000;
const dayPattern = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A calendar day written as `YYYY-MM-DD`, as days counted from 1 January 1970.
 * Returns undefined for any other shape or for a day that does not exist,
 * such as 30 February.
 */
export function calendarDay(day: string): number | undefined {
  const match = dayPattern.exec(day);
  if (!match) return undefined;
  const [year, month, date] = match.slice(1).map(Number);
  const value = new Date(Date.UTC(year!, month! - 1, date!));
  if (
    value.getUTCFullYear() !== year ||
    value.getUTCMonth() !== month! - 1 ||
    value.getUTCDate() !== date
  )
    return undefined;
  return value.getTime() / dayMs;
}

/**
 * Whether a check date is still inside the window the methodology promises:
 * `rateMaxDays` for rates, `tariffMaxDays` for fees and terms.
 *
 * `today` is a Nepal-calendar day (`YYYY-MM-DD`) supplied by the caller, so the
 * result is the same on the server and during hydration and can be tested
 * against any date. A future check date cannot support a figure either.
 */
export function verificationFreshness(
  checkedOn: string | undefined,
  kind: EvidenceKind,
  today: string,
): Freshness {
  const checked = checkedOn ? calendarDay(checkedOn) : undefined;
  const now = calendarDay(today);
  if (checked === undefined || now === undefined) return "undated";
  const age = now - checked;
  const window =
    kind === "rate" ? methodology.rateMaxDays : methodology.tariffMaxDays;
  return age < 0 || age > window ? "due-for-recheck" : "current";
}
