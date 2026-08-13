import { api } from "./api";
import type { District } from "@/types/district";

export async function fetchDistricts(): Promise<District[]> {
  const { districts } = await api.get<{ districts: District[] }>("/districts");
  return districts;
}
