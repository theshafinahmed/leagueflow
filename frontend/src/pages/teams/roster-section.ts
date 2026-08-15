import { createCard } from "@/components/ui/card";
import { createButton } from "@/components/ui/button";
import { createInputField } from "@/components/ui/input";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createAlert } from "@/components/ui/alert";
import { createEmptyState } from "@/components/ui/empty-state";
import { addPlayerToTeam, removePlayerFromTeam, fetchAvailablePlayers } from "@/services/teams";
import { ApiError } from "@/services/api";
import type { RosterPlayer } from "@/types/team";

function createRosterRow(player: RosterPlayer, canManage: boolean, onChange: () => void): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "flex items-center justify-between gap-3 py-3";

  const info = document.createElement("div");
  info.className = "flex items-center gap-3";

  const jersey = document.createElement("span");
  jersey.className =
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-accent text-xs font-extrabold text-accent-foreground";
  jersey.textContent = String(player.jerseyNo);

  const name = document.createElement("span");
  name.className = "text-sm font-bold text-ink";
  name.textContent = player.name;

  info.append(jersey, name);
  row.append(info);

  if (canManage) {
    const removeButton = createButton({
      label: "Remove",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        if (!window.confirm(`Remove ${player.name} from the roster?`)) return;
        void (async () => {
          removeButton.disabled = true;
          try {
            await removePlayerFromTeam(player.id);
            onChange();
          } catch {
            removeButton.disabled = false;
          }
        })();
      },
    });
    row.append(removeButton);
  }

  return row;
}

async function createAddPlayerForm(teamId: number, tournamentId: number, onChange: () => void): Promise<HTMLElement> {
  try {
    const available = await fetchAvailablePlayers(tournamentId);

    if (available.length === 0) {
      return createEmptyState({
        icon: "users",
        title: "No eligible players",
        description: "Every tournament member with the Player role is already on a team.",
      });
    }

    const options: SelectOption[] = available.map((player) => ({ label: player.name, value: String(player.userId) }));

    const form = document.createElement("form");
    form.className = "flex flex-col gap-4";

    const row = document.createElement("div");
    row.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";

    const errorHost = document.createElement("div");

    row.append(
      createSelectField({ label: "Player", name: "userId", options, required: true }),
      createInputField({ label: "Jersey number", name: "jerseyNo", type: "number", required: true }),
    );

    form.append(row, errorHost, createButton({ label: "Add to roster", type: "submit", size: "sm" }));

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      errorHost.replaceChildren();

      const submitButton = form.querySelector("button[type=submit]");
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

      const data = new FormData(form);

      try {
        await addPlayerToTeam(teamId, {
          userId: Number(data.get("userId") ?? 0),
          jerseyNo: Number(data.get("jerseyNo") ?? 0),
        });
        onChange();
      } catch (error) {
        const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
        errorHost.append(createAlert({ tone: "danger", title: "Couldn't add player", description: message }));
        if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
      }
    });

    return form;
  } catch {
    return createAlert({
      tone: "danger",
      title: "Couldn't load eligible players",
      description: "Check that the server is running, then refresh the page.",
    });
  }
}

export async function createRosterSection(
  teamId: number,
  tournamentId: number,
  roster: RosterPlayer[],
  canManage: boolean,
  onChange: () => void,
): Promise<HTMLDivElement> {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = `Roster (${roster.length})`;
  card.append(heading);

  if (roster.length === 0) {
    card.append(
      createEmptyState({
        icon: "users",
        title: "No players yet",
        description: canManage ? "Add a player below to build this team's roster." : "This team hasn't added any players yet.",
      }),
    );
  } else {
    const list = document.createElement("div");
    list.className = "flex flex-col divide-y-2 divide-ink";
    roster.forEach((player) => list.append(createRosterRow(player, canManage, onChange)));
    card.append(list);
  }

  if (canManage) {
    const divider = document.createElement("div");
    divider.className = "border-t-2 border-ink pt-4";
    divider.append(await createAddPlayerForm(teamId, tournamentId, onChange));
    card.append(divider);
  }

  return card;
}
