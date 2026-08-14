import { api } from "./api";
import type { Tournament } from "@/types/tournament";

export interface TournamentFilters {
  search?: string;
  districtId?: number;
}

export interface CreateTournamentPayload {
  name: string;
  districtId: number;
  startDate: string;
}

function buildQuery(filters: TournamentFilters): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.districtId) params.set("districtId", String(filters.districtId));

  const query = params.toString();
  return query ? `?${query}` : "";
}

export async function fetchTournaments(filters: TournamentFilters = {}): Promise<Tournament[]> {
  const { tournaments } = await api.get<{ tournaments: Tournament[] }>(`/tournaments${buildQuery(filters)}`);
  return tournaments;
}

export async function createTournament(payload: CreateTournamentPayload): Promise<Tournament> {
  const { tournament } = await api.post<{ tournament: Tournament }>("/tournaments", payload);
  return tournament;
}

export async function fetchTournament(id: number): Promise<Tournament> {
  const { tournament } = await api.get<{ tournament: Tournament }>(`/tournaments/${id}`);
  return tournament;
}
