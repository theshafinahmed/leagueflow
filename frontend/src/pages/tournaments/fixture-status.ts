import type { BadgeTone } from "@/components/ui/badge";
import type { FixtureStatus } from "@/types/fixture";

export const FIXTURE_STATUSES: FixtureStatus[] = ["scheduled", "ongoing", "completed", "postponed", "cancelled"];

export const FIXTURE_STATUS_LABEL: Record<FixtureStatus, string> = {
  scheduled: "Scheduled",
  ongoing: "Live",
  completed: "Final",
  postponed: "Postponed",
  cancelled: "Cancelled",
};

export const FIXTURE_STATUS_TONE: Record<FixtureStatus, BadgeTone> = {
  scheduled: "neutral",
  ongoing: "accent",
  completed: "primary",
  postponed: "accent",
  cancelled: "danger",
};
