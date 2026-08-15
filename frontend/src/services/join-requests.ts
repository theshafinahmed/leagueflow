import { api } from "./api";
import type { JoinRequest, PendingJoinRequest } from "@/types/join-request";

export interface CreateJoinRequestPayload {
  role: string;
  message?: string;
}

export async function createJoinRequest(tournamentId: number, payload: CreateJoinRequestPayload): Promise<JoinRequest> {
  const { joinRequest } = await api.post<{ joinRequest: JoinRequest }>(
    `/tournaments/${tournamentId}/join-requests`,
    payload,
  );
  return joinRequest;
}

export async function fetchPendingJoinRequests(tournamentId: number): Promise<PendingJoinRequest[]> {
  const { joinRequests } = await api.get<{ joinRequests: PendingJoinRequest[] }>(
    `/tournaments/${tournamentId}/join-requests`,
  );
  return joinRequests;
}

export async function cancelJoinRequest(id: number): Promise<void> {
  await api.post(`/join-requests/${id}/cancel`);
}

export async function acceptJoinRequest(id: number): Promise<void> {
  await api.post(`/join-requests/${id}/accept`);
}

export async function rejectJoinRequest(id: number): Promise<void> {
  await api.post(`/join-requests/${id}/reject`);
}
