const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** Formats an ISO date ("2026-09-01") as "Sep 1, 2026", parsed as a local date. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return DATE_FORMATTER.format(new Date(year ?? 0, (month ?? 1) - 1, day ?? 1));
}

/** Formats a MySQL datetime ("2026-09-01 14:05:00") as "Sep 1, 2:05 PM". */
export function formatDateTime(isoDateTime: string): string {
  const [datePart, timePart] = isoDateTime.split(" ");
  const [year, month, day] = (datePart ?? "").split("-").map(Number);
  const [hour, minute] = (timePart ?? "0:0").split(":").map(Number);
  return DATE_TIME_FORMATTER.format(new Date(year ?? 0, (month ?? 1) - 1, day ?? 1, hour ?? 0, minute ?? 0));
}
