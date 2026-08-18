import "@/styles/main.css";
import { createColorSection } from "./sections/colors";
import { createTypographySection } from "./sections/typography";
import { createButtonSection } from "./sections/buttons";
import { createBadgeSection } from "./sections/badges";
import { createFormSection } from "./sections/forms";
import { createCardSection } from "./sections/cards";
import { createFeedbackSection } from "./sections/feedback";
import { createOverlaySection } from "./sections/overlays";
import { createIconSection } from "./sections/icon-set";
import { createMotionSection } from "./sections/motion";
import { staggerReveal } from "@/utils/animations";
import { withBasePath } from "@/utils/base-path";

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "colors", label: "Colors" },
  { id: "typography", label: "Typography" },
  { id: "buttons", label: "Buttons" },
  { id: "badges", label: "Badges" },
  { id: "forms", label: "Forms" },
  { id: "cards", label: "Cards" },
  { id: "feedback", label: "Feedback" },
  { id: "overlays", label: "Overlays" },
  { id: "icons", label: "Icons" },
  { id: "motion", label: "Motion" },
];

function createHeader(): HTMLElement {
  const header = document.createElement("header");
  header.className = "sticky top-0 z-40 border-b-2 border-ink bg-background/95 backdrop-blur";

  const inner = document.createElement("div");
  inner.className = "mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6";

  const top = document.createElement("div");
  top.className = "flex items-center justify-between";

  // Not a data-link anchor — design.html is a separate page from the SPA,
  // so this is a real page load, not a router navigation.
  const brand = document.createElement("a");
  brand.href = withBasePath("/");
  brand.className = "text-lg font-extrabold uppercase tracking-tight text-ink";
  brand.textContent = "LeagueFlow";

  const eyebrow = document.createElement("span");
  eyebrow.className =
    "rounded-full border-2 border-ink bg-accent px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-foreground";
  eyebrow.textContent = "Design System";

  top.append(brand, eyebrow);

  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Design system sections");
  nav.className = "-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0";

  NAV_ITEMS.forEach((item) => {
    const link = document.createElement("a");
    link.href = `#${item.id}`;
    link.textContent = item.label;
    link.className =
      "shrink-0 rounded-full border-2 border-ink bg-surface px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-ink transition-colors duration-150 ease-out hover:bg-ink hover:text-background";
    nav.append(link);
  });

  inner.append(top, nav);
  header.append(inner);
  return header;
}

function createFooter(): HTMLElement {
  const footer = document.createElement("footer");
  footer.className = "border-t-2 border-ink bg-ink py-8 text-center text-xs font-bold uppercase tracking-wide text-background";
  footer.textContent = "LeagueFlow Design System — Neo-brutalist, minimal, consistent.";
  return footer;
}

function mount(): void {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-6xl flex-col px-4 sm:px-6";

  main.append(
    createColorSection(),
    createTypographySection(),
    createButtonSection(),
    createBadgeSection(),
    createFormSection(),
    createCardSection(),
    createFeedbackSection(),
    createOverlaySection(),
    createIconSection(),
    createMotionSection(),
  );

  app.append(createHeader(), main, createFooter());

  staggerReveal(main.querySelectorAll("section"), 0.05);
}

document.addEventListener("DOMContentLoaded", mount);
