import { createAppHeader } from "@/components/layout/app-header";
import { createCard } from "@/components/ui/card";
import { createInputField } from "@/components/ui/input";
import { createSelectField, type SelectOption } from "@/components/ui/select";
import { createButton } from "@/components/ui/button";
import { createAlert } from "@/components/ui/alert";
import { createTournament } from "@/services/tournaments";
import { fetchDistricts } from "@/services/districts";
import { ApiError } from "@/services/api";
import { navigate } from "@/router/router";
import type { User } from "@/types/user";

function buildForm(districtOptions: SelectOption[]): HTMLFormElement {
  const form = document.createElement("form");
  form.className = "flex flex-col gap-5";

  const errorHost = document.createElement("div");

  form.append(
    createInputField({ label: "Tournament name", name: "name", placeholder: "e.g. District Cup 2026", required: true }),
    createSelectField({
      label: "District",
      name: "districtId",
      placeholder: "Select a district",
      options: districtOptions,
      required: true,
    }),
    createInputField({ label: "Start date", name: "startDate", type: "date", required: true }),
    errorHost,
    createButton({ label: "Create tournament", type: "submit", className: "w-full" }),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();

    const submitButton = form.querySelector("button[type=submit]");
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

    const data = new FormData(form);

    try {
      const tournament = await createTournament({
        name: String(data.get("name") ?? ""),
        districtId: Number(data.get("districtId") ?? 0),
        startDate: String(data.get("startDate") ?? ""),
      });
      navigate(`/tournaments/${tournament.id}`);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't create tournament", description: message }));
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
    }
  });

  return form;
}

export async function renderCreateTournamentPage(user: User): Promise<HTMLElement> {
  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6";

  const heading = document.createElement("h1");
  heading.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  heading.textContent = "Create Tournament";

  const description = document.createElement("p");
  description.className = "text-sm text-muted";
  description.textContent = "You'll automatically become this tournament's Organizer.";

  const card = createCard();

  try {
    const districts = await fetchDistricts();
    const options: SelectOption[] = districts.map((district) => ({ label: district.name, value: String(district.id) }));
    card.append(buildForm(options));
  } catch {
    card.append(
      createAlert({
        tone: "danger",
        title: "Couldn't load the form",
        description: "Check that the server is running, then refresh the page.",
      }),
    );
  }

  main.append(heading, description, card);
  page.append(createAppHeader(user), main);
  return page;
}
