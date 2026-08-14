import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createLinkButton } from "@/components/ui/button";
import { createIcon } from "@/components/icons/icon";
import { formatDate } from "@/utils/format";
import { STATUS_LABEL, STATUS_TONE } from "./status";
import type { Tournament } from "@/types/tournament";

export function createTournamentCard(tournament: Tournament): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const header = document.createElement("div");
  header.className = "flex items-start justify-between gap-3";

  const name = document.createElement("a");
  name.href = `/tournaments/${tournament.id}`;
  name.dataset.link = "";
  name.className = "text-lg font-extrabold uppercase tracking-wide text-ink hover:underline";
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

  const footer = createLinkButton({
    label: "View tournament",
    href: `/tournaments/${tournament.id}`,
    variant: "outline",
    size: "sm",
    icon: "arrow-right",
    iconPosition: "right",
    className: "self-start",
  });

  card.append(header, meta, footer);
  return card;
}
