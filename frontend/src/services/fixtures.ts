import { api } from "./api";
import type { Fixture, FixtureStatus } from "@/types/fixture";

export interface FixtureDetailsPayload {
  venue: string;
  team1Id: number;
  team2Id: number;
  date: string;
  time: string;
}

export interface FixtureResultPayload {
  status: FixtureStatus;
  team1Goal: number;
  team2Goal: number;
}

export async function fetchFixtures(tournamentId: number): Promise<Fixture[]> {
  const { fixtures } = await api.get<{ fixtures: Fixture[] }>(`/tournaments/${tournamentId}/fixtures`);
  return fixtures;
}

export async function createFixture(tournamentId: number, payload: FixtureDetailsPayload): Promise<Fixture> {
  const { fixture } = await api.post<{ fixture: Fixture }>(`/tournaments/${tournamentId}/fixtures`, payload);
  return fixture;
}

export async function updateFixtureDetails(fixtureId: number, payload: FixtureDetailsPayload): Promise<Fixture> {
  const { fixture } = await api.patch<{ fixture: Fixture }>(`/fixtures/${fixtureId}`, payload);
  return fixture;
}

export async function updateFixtureResult(fixtureId: number, payload: FixtureResultPayload): Promise<Fixture> {
  const { fixture } = await api.patch<{ fixture: Fixture }>(`/fixtures/${fixtureId}/result`, payload);
  return fixture;
}

export async function deleteFixture(fixtureId: number): Promise<void> {
  await api.delete(`/fixtures/${fixtureId}`);
}
