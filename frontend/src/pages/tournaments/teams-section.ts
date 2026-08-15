import { createCard } from "@/components/ui/card";
import { createButton } from "@/components/ui/button";
import { createModal } from "@/components/ui/modal";
import { createInputField } from "@/components/ui/input";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createAlert } from "@/components/ui/alert";
import { createEmptyState } from "@/components/ui/empty-state";
import { createTeam, updateTeam, deleteTeam } from "@/services/teams";
import { ApiError } from "@/services/api";
import type { Team } from "@/types/team";
import type { Member } from "@/types/member";

function coachOptions(members: Member[]): SelectOption[] {
  const coaches = members.filter((member) => member.role === "Coach");
  return [
    { label: "No coach assigned", value: "" },
    ...coaches.map((coach) => ({ label: coach.name, value: String(coach.userId) })),
  ];
}

function createTeamForm(
  coaches: SelectOption[],
  initial: { name?: string; coachId?: number | null },
  submitLabel: string,
  onSubmit: (name: string, coachId: string) => Promise<void>,
): HTMLFormElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-4";

  const errorHost = document.createElement("div");

  const nameField = createInputField({ label: "Team name", name: "name", required: true });
  const nameInput = nameField.querySelector("input");
  if (nameInput && initial.name) nameInput.value = initial.name;

  const coachField = createSelectField({ label: "Coach", name: "coachId", options: coaches });
  const coachSelect = coachField.querySelector("select");
  if (coachSelect && initial.coachId) coachSelect.value = String(initial.coachId);

  const submitButton = createButton({ label: submitLabel, type: "submit" });

  form.append(nameField, coachField, errorHost, submitButton);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();
    submitButton.disabled = true;

    const data = new FormData(form);

    try {
      await onSubmit(String(data.get("name") ?? ""), String(data.get("coachId") ?? ""));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't save team", description: message }));
      submitButton.disabled = false;
    }
  });

  return form;
}

function createTeamRow(team: Team, isOrganizer: boolean, coaches: SelectOption[], onChange: () => void): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "flex flex-wrap items-center justify-between gap-3 py-4";

  const info = document.createElement("div");
  info.className = "flex flex-col gap-1";

  const name = document.createElement("a");
  name.href = `/teams/${team.id}`;
  name.dataset.link = "";
  name.className = "text-sm font-extrabold uppercase tracking-wide text-ink hover:underline";
  name.textContent = team.name;

  const meta = document.createElement("p");
  meta.className = "text-xs text-muted";
  meta.textContent = `${team.coachName ?? "No coach assigned"} · ${team.playerCount} player${team.playerCount === 1 ? "" : "s"} · ${team.wins}W ${team.draws}D ${team.losses}L`;

  info.append(name, meta);
  row.append(info);

  if (isOrganizer) {
    const actions = document.createElement("div");
    actions.className = "flex items-center gap-2";

    const editModal = createModal({
      title: "Edit Team",
      triggerLabel: "Edit",
      triggerVariant: "outline",
      triggerSize: "sm",
      content: createTeamForm(coaches, { name: team.name, coachId: team.coachId }, "Save changes", async (name, coachId) => {
        await updateTeam(team.id, { name, coachId: coachId ? Number(coachId) : null });
        onChange();
      }),
    });

    const deleteButton = createButton({
      label: "Delete",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        if (!window.confirm(`Delete ${team.name}? This removes its whole roster too.`)) return;
        void (async () => {
          deleteButton.disabled = true;
          try {
            await deleteTeam(team.id);
            onChange();
          } catch {
            deleteButton.disabled = false;
          }
        })();
      },
    });

    actions.append(editModal, deleteButton);
    row.append(actions);
  }

  return row;
}

export function createTeamsSection(
  tournamentId: number,
  teams: Team[],
  members: Member[],
  isOrganizer: boolean,
  onChange: () => void,
): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const header = document.createElement("div");
  header.className = "flex flex-wrap items-center justify-between gap-3";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = `Teams (${teams.length})`;

  header.append(heading);

  if (isOrganizer) {
    const createModalEl = createModal({
      title: "Create Team",
      triggerLabel: "Create team",
      triggerSize: "sm",
      content: createTeamForm(coachOptions(members), {}, "Create team", async (name, coachId) => {
        await createTeam(tournamentId, { name, ...(coachId ? { coachId: Number(coachId) } : {}) });
        onChange();
      }),
    });
    header.append(createModalEl);
  }

  card.append(header);

  if (teams.length === 0) {
    card.append(
      createEmptyState({
        icon: "users",
        title: "No teams yet",
        description: isOrganizer ? "Create a team to get started." : "The organizer hasn't created any teams yet.",
      }),
    );
    return card;
  }

  const list = document.createElement("div");
  list.className = "flex flex-col divide-y-2 divide-ink";
  teams.forEach((team) => list.append(createTeamRow(team, isOrganizer, coachOptions(members), onChange)));
  card.append(list);

  return card;
}
