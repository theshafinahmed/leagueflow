import { api } from "./api";
import type { Awards } from "@/types/award";

export interface UpdateAwardsPayload {
  firstPlaceTeamId?: number | null;
  secondPlaceTeamId?: number | null;
  goldenBootWinnerId?: number | null;
  goldenGlovesWinnerId?: number | null;
}

export async function fetchAwards(tournamentId: number): Promise<Awards> {
  const { awards } = await api.get<{ awards: Awards }>(`/tournaments/${tournamentId}/awards`);
  return awards;
}

export async function updateAwards(tournamentId: number, payload: UpdateAwardsPayload): Promise<Awards> {
  const { awards } = await api.patch<{ awards: Awards }>(`/tournaments/${tournamentId}/awards`, payload);
  return awards;
}
