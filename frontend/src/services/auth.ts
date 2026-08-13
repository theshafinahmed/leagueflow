import { api } from "./api";
import type { User } from "@/types/user";

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  age: number;
  districtId: number;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export async function register(payload: RegisterPayload): Promise<User> {
  const { user } = await api.post<{ user: User }>("/auth/register", payload);
  return user;
}

export async function login(payload: LoginPayload): Promise<User> {
  const { user } = await api.post<{ user: User }>("/auth/login", payload);
  return user;
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout");
}

export async function fetchCurrentUser(): Promise<User | null> {
  const { user } = await api.get<{ user: User | null }>("/auth/me");
  return user;
}
