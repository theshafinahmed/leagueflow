import { createAppHeader } from "@/components/layout/app-header";
import { createInputField } from "@/components/ui/input";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createLinkButton } from "@/components/ui/button";
import { createEmptyState } from "@/components/ui/empty-state";
import { createAlert } from "@/components/ui/alert";
import { fetchTournaments } from "@/services/tournaments";
import { fetchDistricts } from "@/services/districts";
import { debounce } from "@/utils/debounce";
import { createTournamentCard } from "./tournament-card";
import type { User } from "@/types/user";

const ALL_DISTRICTS_VALUE = "";
const SEARCH_DEBOUNCE_MS = 300;

export async function renderBrowseTournamentsPage(user: User): Promise<HTMLElement> {
  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6";

  const headerRow = document.createElement("div");
  headerRow.className = "flex flex-wrap items-center justify-between gap-4";

  const heading = document.createElement("h1");
  heading.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  heading.textContent = "Tournaments";

  headerRow.append(heading, createLinkButton({ label: "Create tournament", href: "/tournaments/new", icon: "plus" }));

  const filterRow = document.createElement("div");
  filterRow.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";

  const searchField = createInputField({ label: "Search by name", type: "search", placeholder: "e.g. District Cup" });
  const searchInput = searchField.querySelector("input");

  let districtOptions: SelectOption[] = [];
  try {
    const districts = await fetchDistricts();
    districtOptions = [
      { label: "All districts", value: ALL_DISTRICTS_VALUE },
      ...districts.map((district) => ({ label: district.name, value: String(district.id) })),
    ];
  } catch {
    districtOptions = [{ label: "All districts", value: ALL_DISTRICTS_VALUE }];
  }

  const districtField = createSelectField({ label: "District", options: districtOptions });
  const districtSelect = districtField.querySelector("select");

  filterRow.append(searchField, districtField);

  const resultsHost = document.createElement("div");
  resultsHost.className = "flex flex-col gap-4";

  async function loadResults(): Promise<void> {
    resultsHost.replaceChildren();

    const search = searchInput?.value.trim() || undefined;
    const districtId = districtSelect?.value ? Number(districtSelect.value) : undefined;

    try {
      const tournaments = await fetchTournaments({ search, districtId });

      if (tournaments.length === 0) {
        resultsHost.append(
          createEmptyState({
            icon: "trophy",
            title: "No tournaments found",
            description: search || districtId
              ? "Try a different search or district."
              : "Be the first to create one.",
          }),
        );
        return;
      }

      const grid = document.createElement("div");
      grid.className = "grid grid-cols-1 gap-4 sm:grid-cols-2";
      tournaments.forEach((tournament) => grid.append(createTournamentCard(tournament)));
      resultsHost.append(grid);
    } catch {
      resultsHost.append(
        createAlert({
          tone: "danger",
          title: "Couldn't load tournaments",
          description: "Check that the server is running, then refresh the page.",
        }),
      );
    }
  }

  const debouncedLoad = debounce(() => void loadResults(), SEARCH_DEBOUNCE_MS);
  searchInput?.addEventListener("input", debouncedLoad);
  districtSelect?.addEventListener("change", () => void loadResults());

  main.append(headerRow, filterRow, resultsHost);
  page.append(createAppHeader(user), main);

  void loadResults();

  return page;
}
