const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Formats an ISO date ("2026-09-01") as "Sep 1, 2026", parsed as a local date. */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return DATE_FORMATTER.format(new Date(year ?? 0, (month ?? 1) - 1, day ?? 1));
}
