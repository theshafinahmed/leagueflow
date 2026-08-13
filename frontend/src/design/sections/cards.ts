import { createCard } from "@/components/ui/card";
import { createAvatar } from "@/components/ui/avatar";
import { createBadge } from "@/components/ui/badge";
import { createStatCard } from "@/components/ui/stat-card";
import { createSection } from "../section-shell";

function createTeamCardExample(): HTMLDivElement {
  const card = createCard();
  card.className += " flex items-center gap-4";

  const avatar = createAvatar({ name: "Riverside FC", size: "lg" });

  const meta = document.createElement("div");
  meta.className = "flex flex-col gap-2";

  const name = document.createElement("p");
  name.className = "text-lg font-extrabold uppercase tracking-wide text-ink";
  name.textContent = "Riverside FC";

  const coach = document.createElement("p");
  coach.className = "text-sm text-muted";
  coach.textContent = "Coach: Amina Rahman";

  meta.append(name, coach, createBadge({ label: "Group A", tone: "accent" }));
  card.append(avatar, meta);
  return card;
}

function createStatCardExamples(): HTMLDivElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-4 sm:grid-cols-3";
  grid.append(
    createStatCard({ label: "Matches Played", value: "12", icon: "calendar" }),
    createStatCard({ label: "Goals Scored", value: "34", icon: "trophy" }),
    createStatCard({ label: "Points", value: "27", icon: "star" }),
  );
  return grid;
}

export function createCardSection(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-6";
  wrapper.append(createTeamCardExample(), createStatCardExamples());

  return createSection(
    "cards",
    "Cards",
    "One base Card — a white surface with an ink border and hard shadow — composed with other components to build team, stat, and fixture blocks.",
    wrapper,
  );
}
