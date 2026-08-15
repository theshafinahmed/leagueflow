import { api } from "./api";
import type { Member } from "@/types/member";

export async function fetchMembers(tournamentId: number): Promise<Member[]> {
  const { members } = await api.get<{ members: Member[] }>(`/tournaments/${tournamentId}/members`);
  return members;
}

export async function updateMemberRole(memberId: number, role: string): Promise<void> {
  await api.patch(`/members/${memberId}`, { role });
}

export async function removeMember(memberId: number): Promise<void> {
  await api.delete(`/members/${memberId}`);
}

export async function leaveTournament(tournamentId: number): Promise<void> {
  await api.post(`/tournaments/${tournamentId}/leave`);
}
