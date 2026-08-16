import { createCard } from "@/components/ui/card";
import { createTable, createTableHeaderRow, createTableCell, type TableColumn } from "@/components/ui/table";
import { createEmptyState } from "@/components/ui/empty-state";
import type { Standing } from "@/types/standing";

const COLUMNS: TableColumn[] = [
  { label: "#", align: "center" },
  { label: "Team" },
  { label: "MP", align: "center" },
  { label: "W", align: "center" },
  { label: "D", align: "center" },
  { label: "L", align: "center" },
  { label: "GF", align: "center" },
  { label: "GA", align: "center" },
  { label: "GD", align: "center" },
  { label: "Pts", align: "center" },
];

function createStandingRow(standing: Standing): HTMLTableRowElement {
  const row = document.createElement("tr");

  const teamLink = document.createElement("a");
  teamLink.href = `/teams/${standing.teamId}`;
  teamLink.dataset.link = "";
  teamLink.className = "font-bold text-ink hover:underline";
  teamLink.textContent = standing.name;

  const goalDifference = standing.goalDifference > 0 ? `+${standing.goalDifference}` : String(standing.goalDifference);

  row.append(
    createTableCell(String(standing.position), "center"),
    createTableCell(teamLink),
    createTableCell(String(standing.played), "center"),
    createTableCell(String(standing.wins), "center"),
    createTableCell(String(standing.draws), "center"),
    createTableCell(String(standing.losses), "center"),
    createTableCell(String(standing.goalsFor), "center"),
    createTableCell(String(standing.goalsAgainst), "center"),
    createTableCell(goalDifference, "center"),
    createTableCell(String(standing.points), "center"),
  );

  return row;
}

export function createStandingsSection(standings: Standing[]): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = "Standings";
  card.append(heading);

  if (standings.length === 0) {
    card.append(
      createEmptyState({
        icon: "trophy",
        title: "No standings yet",
        description: "Create teams and complete a match to see the table here.",
      }),
    );
    return card;
  }

  card.append(createTable(createTableHeaderRow(COLUMNS), standings.map(createStandingRow)));
  return card;
}
