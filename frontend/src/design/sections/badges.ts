import { createBadge, type BadgeTone } from "@/components/ui/badge";
import { createSection } from "../section-shell";

interface StatusExample {
  label: string;
  tone: BadgeTone;
}

const MATCH_STATUSES: StatusExample[] = [
  { label: "Upcoming", tone: "neutral" },
  { label: "Ongoing", tone: "accent" },
  { label: "Finished", tone: "primary" },
  { label: "Cancelled", tone: "danger" },
];

export function createBadgeSection(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-4";

  const row = document.createElement("div");
  row.className = "flex flex-wrap items-center gap-3";
  MATCH_STATUSES.forEach(({ label, tone }) => row.append(createBadge({ label, tone })));

  const caption = document.createElement("p");
  caption.className = "text-xs text-muted";
  caption.textContent = "Example usage: tournament and match status labels.";

  wrapper.append(row, caption);

  return createSection(
    "badges",
    "Badges",
    "Small, high-contrast status pills. The same four tones are reused everywhere a status needs to be shown.",
    wrapper,
  );
}
