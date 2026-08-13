import { createSection } from "../section-shell";

interface TypeStyle {
  label: string;
  sampleClass: string;
  usage: string;
}

const TYPE_STYLES: TypeStyle[] = [
  { label: "Display", sampleClass: "text-4xl font-extrabold uppercase tracking-tight sm:text-5xl", usage: "text-5xl · 800 · hero headings" },
  { label: "Heading 1", sampleClass: "text-3xl font-extrabold uppercase tracking-tight", usage: "text-3xl · 800 · page titles" },
  { label: "Heading 2", sampleClass: "text-2xl font-extrabold uppercase tracking-tight", usage: "text-2xl · 800 · section titles" },
  { label: "Heading 3", sampleClass: "text-lg font-bold uppercase tracking-wide", usage: "text-lg · 700 · card titles" },
  { label: "Body", sampleClass: "text-base font-medium", usage: "text-base · 500 · paragraphs" },
  { label: "Small", sampleClass: "text-sm text-muted", usage: "text-sm · 400 · helper text" },
  { label: "Eyebrow", sampleClass: "text-xs font-bold uppercase tracking-wide text-muted", usage: "text-xs · 700 · labels & tags" },
];

const SAMPLE_TEXT = "Kickoff Round";

export function createTypographySection(): HTMLElement {
  const list = document.createElement("div");
  list.className = "flex flex-col divide-y-2 divide-ink rounded-xl border-2 border-ink bg-surface shadow-brutal";

  TYPE_STYLES.forEach(({ label, sampleClass, usage }) => {
    const row = document.createElement("div");
    row.className = "flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6";

    const sample = document.createElement("p");
    sample.className = sampleClass;
    sample.textContent = SAMPLE_TEXT;

    const meta = document.createElement("div");
    meta.className = "flex shrink-0 flex-col gap-0.5 sm:text-right";

    const metaLabel = document.createElement("p");
    metaLabel.className = "text-xs font-bold uppercase tracking-wide text-ink";
    metaLabel.textContent = label;

    const metaUsage = document.createElement("p");
    metaUsage.className = "font-mono text-xs text-muted";
    metaUsage.textContent = usage;

    meta.append(metaLabel, metaUsage);
    row.append(sample, meta);
    list.append(row);
  });

  return createSection(
    "typography",
    "Typography",
    "One system font stack, one weight-and-case pattern per level. Headings are bold, uppercase, and tight; body copy stays readable and quiet.",
    list,
  );
}
