import { createIcon, ICON_NAMES } from "@/components/icons/icon";
import { createSection } from "../section-shell";

export function createIconSection(): HTMLElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8";

  ICON_NAMES.forEach((name) => {
    const cell = document.createElement("div");
    cell.className = "flex flex-col items-center gap-2 rounded-xl border-2 border-ink bg-surface p-4 text-ink";
    cell.append(createIcon({ name, size: 22 }));

    const label = document.createElement("span");
    label.className = "text-center text-xs font-medium text-muted";
    label.textContent = name;

    cell.append(label);
    grid.append(cell);
  });

  return createSection(
    "icons",
    "Icons",
    "A small, hand-drawn line-icon set — 24x24 grid, 2px stroke, currentColor. No icon package is installed.",
    grid,
  );
}
