import { createCard } from "@/components/ui/card";
import { createStatCard } from "@/components/ui/stat-card";
import { createButton } from "@/components/ui/button";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createAlert } from "@/components/ui/alert";
import { updateAwards } from "@/services/awards";
import { ApiError } from "@/services/api";
import type { Awards } from "@/types/award";
import type { Team } from "@/types/team";
import type { Member } from "@/types/member";

const NOT_SELECTED = "";

function teamOptions(teams: Team[]): SelectOption[] {
  return [{ label: "Not selected", value: NOT_SELECTED }, ...teams.map((team) => ({ label: team.name, value: String(team.id) }))];
}

function playerOptions(members: Member[]): SelectOption[] {
  const players = members.filter((member) => member.role === "Player");
  return [
    { label: "Not selected", value: NOT_SELECTED },
    ...players.map((player) => ({ label: player.name, value: String(player.userId) })),
  ];
}

function createAwardsDisplay(awards: Awards): HTMLDivElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";

  grid.append(
    createStatCard({ label: "Champion", value: awards.firstPlaceTeamName ?? "Not yet decided", icon: "trophy" }),
    createStatCard({ label: "Runner-up", value: awards.secondPlaceTeamName ?? "Not yet decided", icon: "star" }),
    createStatCard({ label: "Golden Boot", value: awards.goldenBootWinnerName ?? "Not yet decided", icon: "flag" }),
    createStatCard({ label: "Golden Gloves", value: awards.goldenGlovesWinnerName ?? "Not yet decided", icon: "shield" }),
  );

  return grid;
}

function createAwardsForm(
  tournamentId: number,
  awards: Awards,
  teams: Team[],
  members: Member[],
  onChange: () => void,
): HTMLFormElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-4";

  const errorHost = document.createElement("div");

  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";

  const championField = createSelectField({ label: "Champion", name: "firstPlaceTeamId", options: teamOptions(teams) });
  const championSelect = championField.querySelector("select");
  if (championSelect && awards.firstPlaceTeamId) championSelect.value = String(awards.firstPlaceTeamId);

  const runnerUpField = createSelectField({ label: "Runner-up", name: "secondPlaceTeamId", options: teamOptions(teams) });
  const runnerUpSelect = runnerUpField.querySelector("select");
  if (runnerUpSelect && awards.secondPlaceTeamId) runnerUpSelect.value = String(awards.secondPlaceTeamId);

  const goldenBootField = createSelectField({
    label: "Golden Boot",
    name: "goldenBootWinnerId",
    options: playerOptions(members),
  });
  const goldenBootSelect = goldenBootField.querySelector("select");
  if (goldenBootSelect && awards.goldenBootWinnerId) goldenBootSelect.value = String(awards.goldenBootWinnerId);

  const goldenGlovesField = createSelectField({
    label: "Golden Gloves",
    name: "goldenGlovesWinnerId",
    options: playerOptions(members),
  });
  const goldenGlovesSelect = goldenGlovesField.querySelector("select");
  if (goldenGlovesSelect && awards.goldenGlovesWinnerId) goldenGlovesSelect.value = String(awards.goldenGlovesWinnerId);

  grid.append(championField, runnerUpField, goldenBootField, goldenGlovesField);

  const submitButton = createButton({ label: "Save awards", type: "submit", size: "sm" });

  form.append(grid, errorHost, submitButton);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();
    submitButton.disabled = true;

    const data = new FormData(form);
    const toId = (key: string): number | null => {
      const value = String(data.get(key) ?? "");
      return value ? Number(value) : null;
    };

    try {
      await updateAwards(tournamentId, {
        firstPlaceTeamId: toId("firstPlaceTeamId"),
        secondPlaceTeamId: toId("secondPlaceTeamId"),
        goldenBootWinnerId: toId("goldenBootWinnerId"),
        goldenGlovesWinnerId: toId("goldenGlovesWinnerId"),
      });
      onChange();
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't save awards", description: message }));
      submitButton.disabled = false;
    }
  });

  return form;
}

export function createAwardsSection(
  tournamentId: number,
  awards: Awards,
  teams: Team[],
  members: Member[],
  isOrganizer: boolean,
  onChange: () => void,
): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = "Awards";
  card.append(heading);

  card.append(createAwardsDisplay(awards));

  if (isOrganizer) {
    const divider = document.createElement("div");
    divider.className = "flex flex-col gap-4 border-t-2 border-ink pt-4";
    divider.append(createAwardsForm(tournamentId, awards, teams, members, onChange));
    card.append(divider);
  }

  return card;
}
