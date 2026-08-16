import { api } from "./api";
import type { Standing } from "@/types/standing";

export async function fetchStandings(tournamentId: number): Promise<Standing[]> {
  const { standings } = await api.get<{ standings: Standing[] }>(`/tournaments/${tournamentId}/standings`);
  return standings;
}
