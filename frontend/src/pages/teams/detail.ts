import { createAppHeader } from "@/components/layout/app-header";
import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createEmptyState } from "@/components/ui/empty-state";
import { createIcon } from "@/components/icons/icon";
import { fetchTeam } from "@/services/teams";
import { fetchTournament } from "@/services/tournaments";
import { ApiError } from "@/services/api";
import { createRosterSection } from "./roster-section";
import type { User } from "@/types/user";
import type { TeamDetail } from "@/types/team";

function createBackLink(tournamentId: number): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = `/tournaments/${tournamentId}`;
  link.dataset.link = "";
  link.className =
    "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted transition-colors duration-150 ease-out hover:text-ink";
  link.append(createIcon({ name: "chevron-right", size: 14, className: "rotate-180" }), document.createTextNode("Back to tournament"));
  return link;
}

function createTeamHeader(team: TeamDetail): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const header = document.createElement("div");
  header.className = "flex flex-wrap items-start justify-between gap-3";

  const name = document.createElement("h1");
  name.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  name.textContent = team.name;

  header.append(name, createBadge({ label: `${team.wins}W ${team.draws}D ${team.losses}L`, tone: "neutral" }));

  const meta = document.createElement("div");
  meta.className = "flex flex-wrap items-center gap-4 text-sm text-muted";

  const coach = document.createElement("span");
  coach.className = "flex items-center gap-1.5";
  coach.append(createIcon({ name: "whistle", size: 14 }), document.createTextNode(team.coachName ?? "No coach assigned"));

  const players = document.createElement("span");
  players.className = "flex items-center gap-1.5";
  players.append(
    createIcon({ name: "users", size: 14 }),
    document.createTextNode(`${team.playerCount} player${team.playerCount === 1 ? "" : "s"}`),
  );

  meta.append(coach, players);
  card.append(header, meta);

  return card;
}

export async function renderTeamDetailPage(user: User, teamIdParam: string): Promise<HTMLElement> {
  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6";

  const contentHost = document.createElement("div");
  contentHost.className = "flex flex-col gap-6";
  main.append(contentHost);

  const teamId = Number(teamIdParam);

  async function refresh(): Promise<void> {
    contentHost.replaceChildren();

    if (!Number.isInteger(teamId)) {
      contentHost.append(createEmptyState({ icon: "users", title: "Team not found" }));
      return;
    }

    try {
      const team = await fetchTeam(teamId);
      const tournament = await fetchTournament(team.tournamentId);
      const canManage = tournament.viewerRole === "Organizer" || team.coachId === user.id;

      contentHost.append(createBackLink(team.tournamentId));
      contentHost.append(createTeamHeader(team));
      contentHost.append(await createRosterSection(team.id, team.tournamentId, team.roster, canManage, () => void refresh()));
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 404
          ? "This team doesn't exist, or may have been removed."
          : "Couldn't load this team. Check that the server is running.";
      contentHost.append(createEmptyState({ icon: "users", title: "Team not found", description: message }));
    }
  }

  await refresh();

  page.append(createAppHeader(user), main);
  return page;
}
