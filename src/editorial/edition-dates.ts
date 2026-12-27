import { bsToAdIso, isValidBsDate } from "@inicrea/bikram-sambat-core";
import type { StatedDate } from "../domain/freshness.ts";

// The dates an edition label states, in the forms this catalog uses. A label
// says when a page was read ("checked 24 November 2026") or when the bank's
// publication is dated ("17 September 2026 tariff", "September 2026 tariff",
// "eff. Bhadra 2083"). A label in any other form states no date. Each date is
// written in the stored form: an ISO day, an ISO month, or a Bikram Sambat
// month as "bs:YYYY-MM".

export type EditionDates = {
  publishedOn?: StatedDate;
  checkedOn?: StatedDate;
};

const GREGORIAN = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];
const BIKRAM = [
  "baisakh",
  "jestha",
  "asadh",
  "shrawan",
  "bhadra",
  "aswin",
  "kartik",
  "mangsir",
  "poush",
  "magh",
  "falgun",
  "chaitra",
];
const SPELLINGS: Record<string, number> = {
  baishakh: 1,
  jeth: 2,
  ashadh: 3,
  asar: 3,
  shravan: 4,
  sawan: 4,
  ashoj: 6,
  ashwin: 6,
  push: 9,
  phalgun: 11,
};

const pad = (value: number, width: number) =>
  String(value).padStart(width, "0");

function gregorianMonth(word: string) {
  const name = word.toLowerCase();
  const index = GREGORIAN.findIndex(
    (month) => month === name || (name.length >= 3 && month.startsWith(name)),
  );
  return index < 0 ? null : index + 1;
}

function bikramMonth(word: string) {
  const name = word.toLowerCase();
  const index = BIKRAM.indexOf(name);
  return index >= 0 ? index + 1 : (SPELLINGS[name] ?? null);
}

function gregorianDay(year: number, month: number, day: number) {
  const iso = `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
  const date = new Date(iso + "T00:00:00Z");
  return Number.isNaN(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
    ? null
    : iso;
}

function bikramDay(year: number, month: number, day: number) {
  return isValidBsDate({ year, month, day })
    ? bsToAdIso({ year, month, day })
    : null;
}

function writtenDate(year: number, monthWord: string, day: number | null) {
  const gregorian = gregorianMonth(monthWord);
  if (gregorian) {
    return day === null
      ? `${pad(year, 4)}-${pad(gregorian, 2)}`
      : gregorianDay(year, gregorian, day);
  }
  const bikram = bikramMonth(monthWord);
  if (!bikram) return null;
  // A month keeps its calendar, because neither calendar's month matches.
  return day === null
    ? `bs:${pad(year, 4)}-${pad(bikram, 2)}`
    : bikramDay(year, bikram, day);
}

// One written date: a day, a month, or a numeric Bikram Sambat date.
function readExpression(text: string): StatedDate | null {
  const value = text.trim().replace(/\s+/g, " ");

  const numeric = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  if (numeric) {
    const [year, month, day] = numeric.slice(1).map(Number);
    // These labels write Bikram Sambat numerically and Gregorian in words.
    return bikramDay(year, month, day) ?? gregorianDay(year, month, day);
  }

  const day = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(value);
  if (day) return writtenDate(Number(day[3]), day[2], Number(day[1]));

  const month = /^([A-Za-z]+) (\d{4})$/.exec(value);
  if (month) return writtenDate(Number(month[2]), month[1], null);

  return null;
}

export function editionDates(label: string): EditionDates {
  const dates: EditionDates = {};

  const checked = /\bchecked (\d{1,2}) ([A-Za-z]+) (\d{4})\b/i.exec(label);
  if (checked) {
    const month = gregorianMonth(checked[2]);
    const iso = month
      ? gregorianDay(Number(checked[3]), month, Number(checked[1]))
      : null;
    if (iso) dates.checkedOn = iso;
  }

  const marked = /\b(?:eff\.|effective) ([^)]+?)(?:\)|$)/i.exec(label);
  const numeric = /\((\d{4}-\d{1,2}-\d{1,2})\)/.exec(label);
  const leading = /^(?:\d{1,2} )?[A-Za-z]+ \d{4}(?!\d)/.exec(label);
  const expression = marked?.[1] ?? numeric?.[1] ?? leading?.[0] ?? null;
  const published = expression ? readExpression(expression) : null;
  if (published) dates.publishedOn = published;

  return dates;
}
