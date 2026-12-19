export function verificationDate(iso: string) {
  const date = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    calendar: "gregory",
    timeZone: "UTC",
  }).format(new Date(iso + "T00:00:00Z"));
  return date;
}
