export interface Team {
  id: number;
  tournamentId: number;
  name: string;
  coachId: number | null;
  coachName: string | null;
  wins: number;
  losses: number;
  draws: number;
  score: number;
  playerCount: number;
}

export interface RosterPlayer {
  id: number;
  userId: number;
  name: string;
  jerseyNo: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
}

export interface TeamDetail extends Team {
  roster: RosterPlayer[];
}

export interface AvailablePlayer {
  userId: number;
  name: string;
}
