import type { JoinRequest } from "./join-request";

export type TournamentStatus = "upcoming" | "ongoing";

export interface Tournament {
  id: number;
  name: string;
  districtId: number;
  districtName: string;
  /** ISO date, e.g. "2026-09-01". */
  startDate: string;
  status: TournamentStatus;
  memberCount: number;
  /** Only present on the single-tournament endpoint; null if viewer isn't a member. */
  viewerRole?: string | null;
  /** Only present on the single-tournament endpoint, and only when viewerRole is null. */
  viewerJoinRequest?: JoinRequest | null;
}
