import { createCard } from "@/components/ui/card";
import { createInputField } from "@/components/ui/input";
import { createSelectField } from "@/components/ui/select";
import { createCheckbox } from "@/components/ui/checkbox";
import { createSection } from "../section-shell";

export function createFormSection(): HTMLElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-4 md:grid-cols-2";

  const inputsCard = createCard();
  inputsCard.className += " flex flex-col gap-5";
  inputsCard.append(
    createInputField({ label: "Tournament name", placeholder: "e.g. District Cup 2026" }),
    createInputField({
      label: "Location",
      placeholder: "e.g. Dhanmondi Ground",
      helpText: "Shown to players and viewers on the tournament page.",
    }),
    createInputField({ label: "Email", type: "email", error: "Enter a valid email address." }),
  );

  const controlsCard = createCard();
  controlsCard.className += " flex flex-col gap-5";
  controlsCard.append(
    createSelectField({
      label: "Tournament status",
      placeholder: "Select a status",
      options: [
        { label: "Upcoming", value: "upcoming" },
        { label: "Ongoing", value: "ongoing" },
        { label: "Finished", value: "finished" },
      ],
    }),
    createCheckbox({ label: "Public tournament", checked: true }),
    createCheckbox({ label: "Require join approval" }),
    createInputField({ label: "Disabled field", placeholder: "Not editable", disabled: true }),
  );

  grid.append(inputsCard, controlsCard);

  return createSection(
    "forms",
    "Form Controls",
    "Inputs, selects, and checkboxes share the same 2px ink border and focus ring so a form always reads as one coherent block.",
    grid,
  );
}
