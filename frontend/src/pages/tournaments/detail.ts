import { createAppHeader } from "@/components/layout/app-header";
import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createEmptyState } from "@/components/ui/empty-state";
import { createIcon } from "@/components/icons/icon";
import { fetchTournament } from "@/services/tournaments";
import { ApiError } from "@/services/api";
import { formatDate } from "@/utils/format";
import { STATUS_LABEL, STATUS_TONE } from "./status";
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

function createOverviewCard(tournament: Tournament): HTMLDivElement {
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
    card.append(createBadge({ label: `You are the ${tournament.viewerRole}`, tone: "primary", className: "self-start" }));
  } else {
    const guestNote = document.createElement("p");
    guestNote.className = "text-xs text-muted";
    guestNote.textContent = "You're viewing as a guest. Joining tournaments is coming soon.";
    card.append(guestNote);
  }

  return card;
}

function createComingSoonGrid(): HTMLDivElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";

  grid.append(
    createEmptyState({ icon: "users", title: "Teams", description: "Team management is coming soon." }),
    createEmptyState({ icon: "calendar", title: "Fixtures", description: "Match scheduling is coming soon." }),
  );

  return grid;
}

export async function renderTournamentDetailPage(user: User, idParam: string): Promise<HTMLElement> {
  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6";
  main.append(createBackLink());

  const id = Number(idParam);

  if (!Number.isInteger(id)) {
    main.append(createEmptyState({ icon: "trophy", title: "Tournament not found" }));
    page.append(createAppHeader(user), main);
    return page;
  }

  try {
    const tournament = await fetchTournament(id);
    main.append(createOverviewCard(tournament), createComingSoonGrid());
  } catch (error) {
    const message =
      error instanceof ApiError && error.status === 404
        ? "This tournament doesn't exist, or may have been removed."
        : "Couldn't load this tournament. Check that the server is running.";
    main.append(createEmptyState({ icon: "trophy", title: "Tournament not found", description: message }));
  }

  page.append(createAppHeader(user), main);
  return page;
}
