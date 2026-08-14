import type { BadgeTone } from "@/components/ui/badge";
import type { TournamentStatus } from "@/types/tournament";

export const STATUS_LABEL: Record<TournamentStatus, string> = {
  upcoming: "Upcoming",
  ongoing: "Ongoing",
};

export const STATUS_TONE: Record<TournamentStatus, BadgeTone> = {
  upcoming: "neutral",
  ongoing: "accent",
};
