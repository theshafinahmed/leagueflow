import { createTabs } from "@/components/ui/tabs";
import { createModal } from "@/components/ui/modal";
import { createConfirmModal } from "@/components/ui/confirm-modal";
import { createInputField } from "@/components/ui/input";
import { createSelectField } from "@/components/ui/select";
import { createButton } from "@/components/ui/button";
import { createSection } from "../section-shell";

function createTabPanel(text: string): HTMLParagraphElement {
  const panel = document.createElement("p");
  panel.className = "text-sm text-muted";
  panel.textContent = text;
  return panel;
}

function createTabsExample(): HTMLDivElement {
  return createTabs({
    items: [
      { id: "overview", label: "Overview", content: createTabPanel("General tournament details, dates, and description live here.") },
      { id: "fixtures", label: "Fixtures", content: createTabPanel("Scheduled matches, venues, and kickoff times live here.") },
      { id: "standings", label: "Standings", content: createTabPanel("Team rankings by points, goal difference, and wins live here.") },
    ],
  });
}

function createModalExample(): HTMLDivElement {
  const form = document.createElement("div");
  form.className = "flex flex-col gap-4";
  form.append(
    createInputField({ label: "Tournament name", placeholder: "e.g. District Cup 2026" }),
    createSelectField({
      label: "Status",
      placeholder: "Select a status",
      options: [
        { label: "Upcoming", value: "upcoming" },
        { label: "Ongoing", value: "ongoing" },
      ],
    }),
    createButton({ label: "Create tournament", className: "mt-2 self-start" }),
  );

  return createModal({
    title: "Create Tournament",
    description: "This is a demo dialog — no data is saved yet.",
    content: form,
    triggerLabel: "Open modal",
  });
}

function createConfirmModalExample(): HTMLDivElement {
  return createConfirmModal({
    triggerLabel: "Delete team",
    triggerVariant: "danger",
    title: "Delete this team?",
    message: "This is a demo dialog — no data is deleted. In the app, this pattern replaces window.confirm() everywhere a destructive action needs a second step.",
    onConfirm: async () => {
      // Demo only — resolves immediately instead of calling the API.
    },
  });
}

export function createOverlaySection(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-8";
  wrapper.append(createTabsExample(), createModalExample(), createConfirmModalExample());

  return createSection(
    "overlays",
    "Overlays",
    "Tabs for switching views without navigation, a dialog for short create/edit flows, and a confirm dialog for destructive actions — all close on Escape, backdrop click, or the close button.",
    wrapper,
  );
}
