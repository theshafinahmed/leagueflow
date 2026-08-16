export type FixtureStatus = "scheduled" | "ongoing" | "completed" | "postponed" | "cancelled";

export interface Fixture {
  id: number;
  tournamentId: number;
  venue: string;
  team1Id: number;
  team1Name: string;
  team2Id: number;
  team2Name: string;
  team1Goal: number;
  team2Goal: number;
  /** ISO date, e.g. "2026-12-16". */
  date: string;
  /** "HH:MM". */
  time: string;
  status: FixtureStatus;
}
