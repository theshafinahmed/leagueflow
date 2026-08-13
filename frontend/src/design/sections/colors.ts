import { cx } from "@/utils/cx";
import { createSection } from "../section-shell";

interface Swatch {
  name: string;
  token: string;
  className: string;
}

const SWATCHES: Swatch[] = [
  { name: "Background", token: "background", className: "bg-background text-ink" },
  { name: "Surface", token: "surface", className: "bg-surface text-ink" },
  { name: "Ink", token: "ink", className: "bg-ink text-background" },
  { name: "Muted", token: "muted", className: "bg-muted text-background" },
  { name: "Primary", token: "primary", className: "bg-primary text-primary-foreground" },
  { name: "Accent", token: "accent", className: "bg-accent text-accent-foreground" },
  { name: "Danger", token: "danger", className: "bg-danger text-danger-foreground" },
];

export function createColorSection(): HTMLElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4";

  SWATCHES.forEach(({ name, token, className }) => {
    const card = document.createElement("div");
    card.className = "overflow-hidden rounded-xl border-2 border-ink shadow-brutal";

    const swatch = document.createElement("div");
    swatch.className = cx("flex h-20 items-end p-3 text-xs font-bold uppercase tracking-wide", className);
    swatch.textContent = name;

    const meta = document.createElement("p");
    meta.className = "border-t-2 border-ink bg-surface px-3 py-2 font-mono text-xs text-muted";
    meta.textContent = `--color-${token}`;

    card.append(swatch, meta);
    grid.append(card);
  });

  return createSection(
    "colors",
    "Colors",
    "A deliberately small, consistent palette: warm paper background, near-black ink for text and every border, one green for primary actions, one amber accent, and red reserved strictly for danger.",
    grid,
  );
}
