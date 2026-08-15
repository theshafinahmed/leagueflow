import { createAppHeader } from "@/components/layout/app-header";
import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createButton } from "@/components/ui/button";
import { createEmptyState } from "@/components/ui/empty-state";
import { createAlert } from "@/components/ui/alert";
import { createIcon } from "@/components/icons/icon";
import { fetchTournament } from "@/services/tournaments";
import { fetchMembers, leaveTournament } from "@/services/members";
import { fetchPendingJoinRequests } from "@/services/join-requests";
import { fetchTeams } from "@/services/teams";
import { ApiError } from "@/services/api";
import { formatDate } from "@/utils/format";
import { STATUS_LABEL, STATUS_TONE } from "./status";
import { createMembersSection } from "./members-section";
import { createJoinRequestsSection } from "./join-requests-section";
import { createJoinPanel } from "./join-panel";
import { createTeamsSection } from "./teams-section";
import type { User } from "@/types/user";
import type { Tournament } from "@/types/tournament";

function createBackLink(): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = "/tournaments";
  link.dataset.link = "";
  link.className =
    "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted transition-colors duration-150 ease-out hover:text-ink";
  link.append(createIcon({ name: "chevron-right", size: 14, className: "rotate-180" }), document.createTextNode("Back to tournaments"));
  return link;
}

function createOverviewCard(tournament: Tournament, onChange: () => void): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const header = document.createElement("div");
  header.className = "flex flex-wrap items-start justify-between gap-3";

  const name = document.createElement("h1");
  name.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  name.textContent = tournament.name;

  header.append(name, createBadge({ label: STATUS_LABEL[tournament.status], tone: STATUS_TONE[tournament.status] }));

  const meta = document.createElement("div");
  meta.className = "flex flex-wrap items-center gap-4 text-sm text-muted";

  const district = document.createElement("span");
  district.className = "flex items-center gap-1.5";
  district.append(createIcon({ name: "flag", size: 14 }), document.createTextNode(tournament.districtName));

  const date = document.createElement("span");
  date.className = "flex items-center gap-1.5";
  date.append(createIcon({ name: "calendar", size: 14 }), document.createTextNode(formatDate(tournament.startDate)));

  const members = document.createElement("span");
  members.className = "flex items-center gap-1.5";
  members.append(
    createIcon({ name: "users", size: 14 }),
    document.createTextNode(`${tournament.memberCount} member${tournament.memberCount === 1 ? "" : "s"}`),
  );

  meta.append(district, date, members);
  card.append(header, meta);

  if (tournament.viewerRole) {
    const footer = document.createElement("div");
    footer.className = "flex flex-wrap items-center justify-between gap-3";

    const errorHost = document.createElement("div");

    const leaveButton = createButton({
      label: "Leave tournament",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        if (!window.confirm("Leave this tournament?")) return;
        void (async () => {
          errorHost.replaceChildren();
          leaveButton.disabled = true;
          try {
            await leaveTournament(tournament.id);
            onChange();
          } catch (error) {
            const message = error instanceof ApiError ? error.message : "Couldn't leave this tournament.";
            errorHost.append(createAlert({ tone: "danger", title: "Couldn't leave", description: message }));
            leaveButton.disabled = false;
          }
        })();
      },
    });

    footer.append(createBadge({ label: `You are the ${tournament.viewerRole}`, tone: "primary" }), leaveButton);
    card.append(footer, errorHost);
  } else {
    const guestNote = document.createElement("p");
    guestNote.className = "text-xs text-muted";
    guestNote.textContent = "You're not a member of this tournament yet.";
    card.append(guestNote);
  }

  return card;
}

function createFixturesPlaceholder(): HTMLDivElement {
  return createEmptyState({ icon: "calendar", title: "Fixtures", description: "Match scheduling is coming soon." });
}

export async function renderTournamentDetailPage(user: User, idParam: string): Promise<HTMLElement> {
  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6";
  main.append(createBackLink());

  const contentHost = document.createElement("div");
  contentHost.className = "flex flex-col gap-6";
  main.append(contentHost);

  const id = Number(idParam);

  async function refresh(): Promise<void> {
    contentHost.replaceChildren();

    if (!Number.isInteger(id)) {
      contentHost.append(createEmptyState({ icon: "trophy", title: "Tournament not found" }));
      return;
    }

    try {
      const tournament = await fetchTournament(id);
      const members = await fetchMembers(id);
      const teams = await fetchTeams(id);
      const isOrganizer = tournament.viewerRole === "Organizer";
      const pendingRequests = isOrganizer ? await fetchPendingJoinRequests(id) : [];

      contentHost.append(createOverviewCard(tournament, () => void refresh()));

      if (!tournament.viewerRole) {
        contentHost.append(createJoinPanel(id, tournament.viewerJoinRequest ?? null, () => void refresh()));
      }

      const joinRequestsSection = createJoinRequestsSection(pendingRequests, () => void refresh());
      if (joinRequestsSection) contentHost.append(joinRequestsSection);

      contentHost.append(createMembersSection(members, isOrganizer, user.id, () => void refresh()));
      contentHost.append(createTeamsSection(id, teams, members, isOrganizer, () => void refresh()));
      contentHost.append(createFixturesPlaceholder());
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 404
          ? "This tournament doesn't exist, or may have been removed."
          : "Couldn't load this tournament. Check that the server is running.";
      contentHost.append(createEmptyState({ icon: "trophy", title: "Tournament not found", description: message }));
    }
  }

  await refresh();

  page.append(createAppHeader(user), main);
  return page;
}
