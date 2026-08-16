import { api } from "./api";
import type { AdminStats, AdminUser, AdminTournament } from "@/types/admin";

export async function fetchAdminStats(): Promise<AdminStats> {
  const { stats } = await api.get<{ stats: AdminStats }>("/admin/stats");
  return stats;
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const { users } = await api.get<{ users: AdminUser[] }>("/admin/users");
  return users;
}

export async function banUser(id: number, banned: boolean): Promise<void> {
  await api.patch(`/admin/users/${id}/ban`, { banned });
}

export async function deleteUser(id: number): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}

export async function fetchAdminTournaments(): Promise<AdminTournament[]> {
  const { tournaments } = await api.get<{ tournaments: AdminTournament[] }>("/admin/tournaments");
  return tournaments;
}

export async function banTournament(id: number, banned: boolean): Promise<void> {
  await api.patch(`/admin/tournaments/${id}/ban`, { banned });
}

export async function deleteTournament(id: number): Promise<void> {
  await api.delete(`/admin/tournaments/${id}`);
}
