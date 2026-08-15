import { api } from "./api";
import type { Team, TeamDetail, AvailablePlayer } from "@/types/team";

export interface CreateTeamPayload {
  name: string;
  coachId?: number;
}

export interface UpdateTeamPayload {
  name?: string;
  coachId?: number | null;
}

export interface AddPlayerPayload {
  userId: number;
  jerseyNo: number;
}

export async function fetchTeams(tournamentId: number): Promise<Team[]> {
  const { teams } = await api.get<{ teams: Team[] }>(`/tournaments/${tournamentId}/teams`);
  return teams;
}

export async function createTeam(tournamentId: number, payload: CreateTeamPayload): Promise<Team> {
  const { team } = await api.post<{ team: Team }>(`/tournaments/${tournamentId}/teams`, payload);
  return team;
}

export async function fetchTeam(teamId: number): Promise<TeamDetail> {
  const { team } = await api.get<{ team: TeamDetail }>(`/teams/${teamId}`);
  return team;
}

export async function updateTeam(teamId: number, payload: UpdateTeamPayload): Promise<Team> {
  const { team } = await api.patch<{ team: Team }>(`/teams/${teamId}`, payload);
  return team;
}

export async function deleteTeam(teamId: number): Promise<void> {
  await api.delete(`/teams/${teamId}`);
}

export async function fetchAvailablePlayers(tournamentId: number): Promise<AvailablePlayer[]> {
  const { players } = await api.get<{ players: AvailablePlayer[] }>(`/tournaments/${tournamentId}/available-players`);
  return players;
}

export async function addPlayerToTeam(teamId: number, payload: AddPlayerPayload): Promise<TeamDetail> {
  const { team } = await api.post<{ team: TeamDetail }>(`/teams/${teamId}/players`, payload);
  return team;
}

export async function removePlayerFromTeam(rosterId: number): Promise<void> {
  await api.delete(`/players/${rosterId}`);
}
