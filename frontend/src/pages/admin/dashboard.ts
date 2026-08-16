import { createAppHeader } from "@/components/layout/app-header";
import { createCard } from "@/components/ui/card";
import { createStatCard } from "@/components/ui/stat-card";
import { createTabs } from "@/components/ui/tabs";
import { createTable, createTableHeaderRow, createTableCell } from "@/components/ui/table";
import { createBadge } from "@/components/ui/badge";
import { createButton } from "@/components/ui/button";
import { createConfirmModal } from "@/components/ui/confirm-modal";
import { createAlert } from "@/components/ui/alert";
import { createSpinner } from "@/components/ui/spinner";
import { createEmptyState } from "@/components/ui/empty-state";
import { formatDate, formatDateTime } from "@/utils/format";
import {
  fetchAdminStats,
  fetchAdminUsers,
  banUser,
  deleteUser,
  fetchAdminTournaments,
  banTournament,
  deleteTournament,
} from "@/services/admin";
import type { AdminUser, AdminTournament } from "@/types/admin";
import type { User } from "@/types/user";

function createLoadErrorAlert(description: string): HTMLElement {
  return createAlert({ tone: "danger", title: "Couldn't load data", description });
}

async function renderOverviewTab(): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.append(createSpinner({ label: "Loading stats" }));

  try {
    const stats = await fetchAdminStats();
    const grid = document.createElement("div");
    grid.className = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";
    grid.append(
      createStatCard({ label: "Total users", value: String(stats.totalUsers), icon: "users" }),
      createStatCard({ label: "Total tournaments", value: String(stats.totalTournaments), icon: "trophy" }),
      createStatCard({ label: "Total teams", value: String(stats.totalTeams), icon: "shield" }),
      createStatCard({ label: "Total matches", value: String(stats.totalMatches), icon: "whistle" }),
      createStatCard({ label: "Completed matches", value: String(stats.completedMatches), icon: "check" }),
    );
    host.replaceChildren(grid);
  } catch {
    host.replaceChildren(createLoadErrorAlert("Check that the server is running, then refresh the page."));
  }

  return host;
}

function renderUsersTab(currentUser: User): HTMLElement {
  const host = document.createElement("div");
  host.append(createSpinner({ label: "Loading users" }));

  async function load(): Promise<void> {
    host.replaceChildren(createSpinner({ label: "Loading users" }));

    try {
      const users = await fetchAdminUsers();

      if (users.length === 0) {
        host.replaceChildren(createEmptyState({ icon: "users", title: "No users found" }));
        return;
      }

      const rows = users.map((user) => createUserRow(user, currentUser, load));
      const headerRow = createTableHeaderRow([
        { label: "Name" },
        { label: "Email" },
        { label: "District" },
        { label: "Role" },
        { label: "Status" },
        { label: "Joined" },
        { label: "Actions", align: "right" },
      ]);

      const card = createCard({ padded: false });
      card.append(createTable(headerRow, rows));
      host.replaceChildren(card);
    } catch {
      host.replaceChildren(createLoadErrorAlert("Check that the server is running, then refresh the page."));
    }
  }

  void load();
  return host;
}

function createUserRow(user: AdminUser, currentUser: User, reload: () => void): HTMLTableRowElement {
  const row = document.createElement("tr");
  const isSelf = user.id === currentUser.id;

  const roleBadge = user.admin ? createBadge({ label: "Admin", tone: "primary" }) : createBadge({ label: "Member" });
  const statusBadge = user.banned
    ? createBadge({ label: "Banned", tone: "danger" })
    : createBadge({ label: "Active", tone: "accent" });

  const actions = document.createElement("div");
  actions.className = "flex items-center justify-end gap-2";

  if (isSelf) {
    actions.append(createBadge({ label: "You" }));
  } else {
    const toggleButton = createButton({
      label: user.banned ? "Unban" : "Ban",
      variant: user.banned ? "outline" : "neutral",
      size: "sm",
      onClick: () => {
        void (async () => {
          toggleButton.disabled = true;
          try {
            await banUser(user.id, !user.banned);
            reload();
          } catch {
            toggleButton.disabled = false;
          }
        })();
      },
    });

    const deleteModal = createConfirmModal({
      triggerLabel: "Delete",
      triggerVariant: "danger",
      title: "Delete this user?",
      message: `This permanently removes ${user.name} and everything tied to their account. This can't be undone.`,
      onConfirm: async () => {
        await deleteUser(user.id);
        reload();
      },
    });

    actions.append(toggleButton, deleteModal);
  }

  row.append(
    createTableCell(user.name),
    createTableCell(user.email),
    createTableCell(user.districtName),
    createTableCell(roleBadge),
    createTableCell(statusBadge),
    createTableCell(formatDateTime(user.createdAt)),
    createTableCell(actions, "right"),
  );

  return row;
}

function renderTournamentsTab(): HTMLElement {
  const host = document.createElement("div");
  host.append(createSpinner({ label: "Loading tournaments" }));

  async function load(): Promise<void> {
    host.replaceChildren(createSpinner({ label: "Loading tournaments" }));

    try {
      const tournaments = await fetchAdminTournaments();

      if (tournaments.length === 0) {
        host.replaceChildren(createEmptyState({ icon: "trophy", title: "No tournaments found" }));
        return;
      }

      const rows = tournaments.map((tournament) => createTournamentRow(tournament, load));
      const headerRow = createTableHeaderRow([
        { label: "Name" },
        { label: "District" },
        { label: "Starts" },
        { label: "Members", align: "center" },
        { label: "Status" },
        { label: "Actions", align: "right" },
      ]);

      const card = createCard({ padded: false });
      card.append(createTable(headerRow, rows));
      host.replaceChildren(card);
    } catch {
      host.replaceChildren(createLoadErrorAlert("Check that the server is running, then refresh the page."));
    }
  }

  void load();
  return host;
}

function createTournamentRow(tournament: AdminTournament, reload: () => void): HTMLTableRowElement {
  const row = document.createElement("tr");

  const statusBadge = tournament.banned
    ? createBadge({ label: "Banned", tone: "danger" })
    : createBadge({ label: "Active", tone: "accent" });

  const actions = document.createElement("div");
  actions.className = "flex items-center justify-end gap-2";

  const toggleButton = createButton({
    label: tournament.banned ? "Unban" : "Ban",
    variant: tournament.banned ? "outline" : "neutral",
    size: "sm",
    onClick: () => {
      void (async () => {
        toggleButton.disabled = true;
        try {
          await banTournament(tournament.id, !tournament.banned);
          reload();
        } catch {
          toggleButton.disabled = false;
        }
      })();
    },
  });

  const deleteModal = createConfirmModal({
    triggerLabel: "Delete",
    triggerVariant: "danger",
    title: "Delete this tournament?",
    message: `This permanently removes "${tournament.name}" along with its teams, fixtures, and members. This can't be undone.`,
    onConfirm: async () => {
      await deleteTournament(tournament.id);
      reload();
    },
  });

  actions.append(toggleButton, deleteModal);

  row.append(
    createTableCell(tournament.name),
    createTableCell(tournament.districtName),
    createTableCell(formatDate(tournament.startDate)),
    createTableCell(String(tournament.memberCount), "center"),
    createTableCell(statusBadge),
    createTableCell(actions, "right"),
  );

  return row;
}

export async function renderAdminDashboardPage(user: User): Promise<HTMLElement> {
  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6";

  const heading = document.createElement("h1");
  heading.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  heading.textContent = "Admin Panel";

  const tabs = createTabs({
    items: [
      { id: "overview", label: "Overview", content: await renderOverviewTab() },
      { id: "users", label: "Users", content: renderUsersTab(user) },
      { id: "tournaments", label: "Tournaments", content: renderTournamentsTab() },
    ],
  });

  main.append(heading, tabs);
  page.append(createAppHeader(user), main);

  return page;
}
