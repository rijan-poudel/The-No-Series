import { calendarDay } from "../domain/freshness.ts";
import { catalogVersion } from "./catalog-version.ts";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const checkedPattern = new RegExp(
  `\\bchecked (\\d{1,2}) (${months.join("|")}) (\\d{4})\\b`,
  "i",
);

/**
 * The check date printed inside an edition label, for example
 * "Bank service charges, checked 24 November 2026". A label that names only the
 * bank's publication period, such as "September 2026 tariff", has no check date.
 */
export function checkedOnFromLabel(label: string): string | undefined {
  const match = checkedPattern.exec(label);
  if (!match) return undefined;
  const month = months.findIndex((name) =>
    match[2].toLowerCase().startsWith(name.toLowerCase()),
  );
  const day =
    match[3] +
    "-" +
    String(month + 1).padStart(2, "0") +
    "-" +
    match[1].padStart(2, "0");
  return month >= 0 && calendarDay(day) !== undefined ? day : undefined;
}

/**
 * The day a reading was last checked. An explicit `checkedOn` wins, then a date
 * printed in the edition label, then the catalog's own check date. The fallback
 * never claims a fresher check than the catalog already tells readers about.
 */
export function readingCheckedOn(reading: {
  edition: string;
  checkedOn?: string;
}): string {
  return (
    reading.checkedOn ??
    checkedOnFromLabel(reading.edition) ??
    catalogVersion
  );
}
