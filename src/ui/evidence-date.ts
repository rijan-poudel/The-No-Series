import { adToBs, formatBs } from "@inicrea/bikram-sambat-core";
import {
  ageInMonths,
  freshness,
  statedDay,
  type EvidenceDates,
} from "../domain/freshness";
import { numberText, t, type Locale } from "./copy";
import { verificationDate } from "./verification-date";

// What a card prints about a reading's date: the basis in words, the date at
// the precision that was stated, and its age once the reading is older than
// its verification window.
export type DateNote = {
  basis: "checked" | "published" | "effective";
  label: string;
  datetime?: string;
  age?: string;
};

// Gregorian months as the catalog's Nepali labels write them. They are listed
// here because the formatter is not an answer: a browser with a reduced
// locale dataset gives a Nepali month name in English.
const MONTHS_NE = [
  "जनवरी",
  "फेब्रुअरी",
  "मार्च",
  "अप्रिल",
  "मे",
  "जुन",
  "जुलाई",
  "अगस्ट",
  "सेप्टेम्बर",
  "अक्टोबर",
  "नोभेम्बर",
  "डिसेम्बर",
];

// A year is written digit by digit, never with a thousands separator.
const yearText = (locale: Locale, year: string) =>
  locale === "en"
    ? year
    : year.replace(/[0-9]/g, (digit) =>
        String.fromCharCode(0x0966 + Number(digit)),
      );

function gregorianMonth(locale: Locale, month: string) {
  const [year, number] = month.split("-");
  const name =
    locale === "ne"
      ? MONTHS_NE[Number(number) - 1]
      : new Intl.DateTimeFormat("en-IN", {
          month: "short",
          timeZone: "UTC",
        }).format(new Date(`${month}-01T00:00:00Z`));
  return `${name} ${yearText(locale, year)}`;
}

function statedDateText(locale: Locale, value: string) {
  const day = statedDay(value);
  if (!day) return value;
  if (day.precision === "day") return verificationDate(locale, day.earliest);
  return day.calendar === "bikram"
    ? formatBs(
        adToBs(day.earliest),
        "MMMM YYYY",
        locale === "ne" ? { locale: "ne" } : undefined,
      )
    : gregorianMonth(locale, value);
}

function ageText(locale: Locale, ageDays: number) {
  const months = ageInMonths(ageDays);
  if (months < 24)
    return `${numberText(locale, months)} ${t(locale, months === 1 ? "monthAgo" : "monthsAgo")}`;
  const years = Math.round(months / 12);
  return `${numberText(locale, years)} ${t(locale, years === 1 ? "yearAgo" : "yearsAgo")}`;
}

// The note for a reading's own dates. `today` is the ISO day the site counts
// from, which a demonstration build keeps fixed.
export function evidenceNote(
  locale: Locale,
  dates: EvidenceDates,
  today: string,
  maxDays?: number,
): DateNote | undefined {
  const fresh = freshness(dates, today, maxDays);
  if (fresh.basis === "none") return undefined;
  return {
    basis: fresh.basis,
    label: statedDateText(locale, fresh.asOf),
    // A Bikram Sambat month has no single Gregorian day to mark up.
    datetime:
      fresh.precision === "day"
        ? fresh.earliestDay
        : fresh.calendar === "gregorian"
          ? fresh.asOf
          : undefined,
    ...(fresh.state === "aged" ? { age: ageText(locale, fresh.ageDays) } : {}),
  };
}
