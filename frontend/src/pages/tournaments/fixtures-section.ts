import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createButton } from "@/components/ui/button";
import { createModal } from "@/components/ui/modal";
import { createConfirmModal } from "@/components/ui/confirm-modal";
import { createInputField } from "@/components/ui/input";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createAlert } from "@/components/ui/alert";
import { createEmptyState } from "@/components/ui/empty-state";
import { createFixture, updateFixtureDetails, updateFixtureResult, deleteFixture } from "@/services/fixtures";
import { ApiError } from "@/services/api";
import { formatDate } from "@/utils/format";
import { FIXTURE_STATUSES, FIXTURE_STATUS_LABEL, FIXTURE_STATUS_TONE } from "./fixture-status";
import type { Fixture, FixtureStatus } from "@/types/fixture";
import type { Team } from "@/types/team";

function teamOptions(teams: Team[]): SelectOption[] {
  return teams.map((team) => ({ label: team.name, value: String(team.id) }));
}

function statusOptions(): SelectOption[] {
  return FIXTURE_STATUSES.map((status) => ({ label: FIXTURE_STATUS_LABEL[status], value: status }));
}

interface DetailsFormValues {
  venue: string;
  team1Id: string;
  team2Id: string;
  date: string;
  time: string;
}

function createFixtureDetailsForm(
  teams: SelectOption[],
  initial: Partial<{ venue: string; team1Id: number; team2Id: number; date: string; time: string }>,
  submitLabel: string,
  onSubmit: (data: DetailsFormValues) => Promise<void>,
): HTMLFormElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-4";

  const errorHost = document.createElement("div");

  const venueField = createInputField({ label: "Venue", name: "venue", required: true });
  const venueInput = venueField.querySelector("input");
  if (venueInput && initial.venue) venueInput.value = initial.venue;

  const team1Field = createSelectField({ label: "Home team", name: "team1Id", options: teams, required: true });
  const team1Select = team1Field.querySelector("select");
  if (team1Select && initial.team1Id) team1Select.value = String(initial.team1Id);

  const team2Field = createSelectField({ label: "Away team", name: "team2Id", options: teams, required: true });
  const team2Select = team2Field.querySelector("select");
  if (team2Select && initial.team2Id) team2Select.value = String(initial.team2Id);

  const teamsRow = document.createElement("div");
  teamsRow.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";
  teamsRow.append(team1Field, team2Field);

  const dateField = createInputField({ label: "Date", name: "date", type: "date", required: true });
  const dateInput = dateField.querySelector("input");
  if (dateInput && initial.date) dateInput.value = initial.date;

  const timeField = createInputField({ label: "Time", name: "time", type: "time", required: true });
  const timeInput = timeField.querySelector("input");
  if (timeInput && initial.time) timeInput.value = initial.time;

  const scheduleRow = document.createElement("div");
  scheduleRow.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";
  scheduleRow.append(dateField, timeField);

  const submitButton = createButton({ label: submitLabel, type: "submit" });

  form.append(venueField, teamsRow, scheduleRow, errorHost, submitButton);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();
    submitButton.disabled = true;

    const data = new FormData(form);

    try {
      await onSubmit({
        venue: String(data.get("venue") ?? ""),
        team1Id: String(data.get("team1Id") ?? ""),
        team2Id: String(data.get("team2Id") ?? ""),
        date: String(data.get("date") ?? ""),
        time: String(data.get("time") ?? ""),
      });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't save fixture", description: message }));
      submitButton.disabled = false;
    }
  });

  return form;
}

function createResultForm(
  fixture: Fixture,
  onSubmit: (data: { status: string; team1Goal: string; team2Goal: string }) => Promise<void>,
): HTMLFormElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-4";

  const errorHost = document.createElement("div");

  const scoreRow = document.createElement("div");
  scoreRow.className = "grid grid-cols-2 gap-4";

  const goal1Field = createInputField({
    label: `${fixture.team1Name} goals`,
    name: "team1Goal",
    type: "number",
    required: true,
  });
  const goal1Input = goal1Field.querySelector("input");
  if (goal1Input) goal1Input.value = String(fixture.team1Goal);

  const goal2Field = createInputField({
    label: `${fixture.team2Name} goals`,
    name: "team2Goal",
    type: "number",
    required: true,
  });
  const goal2Input = goal2Field.querySelector("input");
  if (goal2Input) goal2Input.value = String(fixture.team2Goal);

  scoreRow.append(goal1Field, goal2Field);

  const statusField = createSelectField({ label: "Status", name: "status", options: statusOptions(), required: true });
  const statusSelect = statusField.querySelector("select");
  if (statusSelect) statusSelect.value = fixture.status;

  const submitButton = createButton({ label: "Save result", type: "submit" });

  form.append(scoreRow, statusField, errorHost, submitButton);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();
    submitButton.disabled = true;

    const data = new FormData(form);

    try {
      await onSubmit({
        status: String(data.get("status") ?? ""),
        team1Goal: String(data.get("team1Goal") ?? ""),
        team2Goal: String(data.get("team2Goal") ?? ""),
      });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't save result", description: message }));
      submitButton.disabled = false;
    }
  });

  return form;
}

function createFixtureRow(fixture: Fixture, isOrganizer: boolean, teams: SelectOption[], onChange: () => void): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between";

  const info = document.createElement("div");
  info.className = "flex flex-col gap-1";

  const matchup = document.createElement("div");
  matchup.className = "flex flex-wrap items-center gap-2";

  const teamsLabel = document.createElement("span");
  teamsLabel.className = "text-sm font-extrabold uppercase tracking-wide text-ink";

  const showScore = fixture.status === "completed" || fixture.status === "ongoing";
  teamsLabel.textContent = showScore
    ? `${fixture.team1Name} ${fixture.team1Goal} - ${fixture.team2Goal} ${fixture.team2Name}`
    : `${fixture.team1Name} vs ${fixture.team2Name}`;

  matchup.append(
    teamsLabel,
    createBadge({ label: FIXTURE_STATUS_LABEL[fixture.status], tone: FIXTURE_STATUS_TONE[fixture.status] }),
  );

  const meta = document.createElement("p");
  meta.className = "text-xs text-muted";
  meta.textContent = `${formatDate(fixture.date)} · ${fixture.time} · ${fixture.venue}`;

  info.append(matchup, meta);
  row.append(info);

  if (isOrganizer) {
    const actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-2";

    const editModal = createModal({
      title: "Edit Fixture",
      triggerLabel: "Edit",
      triggerVariant: "outline",
      triggerSize: "sm",
      content: createFixtureDetailsForm(teams, fixture, "Save changes", async (data) => {
        await updateFixtureDetails(fixture.id, {
          venue: data.venue,
          team1Id: Number(data.team1Id),
          team2Id: Number(data.team2Id),
          date: data.date,
          time: data.time,
        });
        onChange();
      }),
    });

    const resultModal = createModal({
      title: "Record Result",
      triggerLabel: "Record score",
      triggerSize: "sm",
      content: createResultForm(fixture, async (data) => {
        await updateFixtureResult(fixture.id, {
          status: data.status as FixtureStatus,
          team1Goal: Number(data.team1Goal),
          team2Goal: Number(data.team2Goal),
        });
        onChange();
      }),
    });

    const deleteButton = createConfirmModal({
      triggerLabel: "Delete",
      title: "Delete Fixture",
      message: "Delete this fixture? This can't be undone.",
      onConfirm: async () => {
        await deleteFixture(fixture.id);
        onChange();
      },
    });

    actions.append(editModal, resultModal, deleteButton);
    row.append(actions);
  }

  return row;
}

export function createFixturesSection(
  tournamentId: number,
  fixtures: Fixture[],
  teams: Team[],
  isOrganizer: boolean,
  onChange: () => void,
): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const header = document.createElement("div");
  header.className = "flex flex-wrap items-center justify-between gap-3";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = `Fixtures (${fixtures.length})`;

  header.append(heading);

  const teamOpts = teamOptions(teams);

  if (isOrganizer && teams.length >= 2) {
    const createModalEl = createModal({
      title: "Create Fixture",
      triggerLabel: "Create fixture",
      triggerSize: "sm",
      content: createFixtureDetailsForm(teamOpts, {}, "Create fixture", async (data) => {
        await createFixture(tournamentId, {
          venue: data.venue,
          team1Id: Number(data.team1Id),
          team2Id: Number(data.team2Id),
          date: data.date,
          time: data.time,
        });
        onChange();
      }),
    });
    header.append(createModalEl);
  }

  card.append(header);

  if (isOrganizer && teams.length < 2) {
    card.append(
      createEmptyState({
        icon: "calendar",
        title: "Create at least two teams first",
        description: "You need two teams in this tournament to schedule a fixture.",
      }),
    );
    return card;
  }

  if (fixtures.length === 0) {
    card.append(
      createEmptyState({
        icon: "calendar",
        title: "No fixtures yet",
        description: isOrganizer ? "Create a fixture to get started." : "The organizer hasn't scheduled any matches yet.",
      }),
    );
    return card;
  }

  const list = document.createElement("div");
  list.className = "flex flex-col divide-y-2 divide-ink";
  fixtures.forEach((fixture) => list.append(createFixtureRow(fixture, isOrganizer, teamOpts, onChange)));
  card.append(list);

  return card;
}
