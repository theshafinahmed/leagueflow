import { createButton } from "@/components/ui/button";
import { MOTION_DURATION, MOTION_EASE, pressScale, staggerReveal } from "@/utils/animations";
import { createSection } from "../section-shell";

const DURATION_ROWS: { label: string; value: number }[] = [
  { label: "press", value: MOTION_DURATION.press },
  { label: "fast", value: MOTION_DURATION.fast },
  { label: "base", value: MOTION_DURATION.base },
  { label: "slow", value: MOTION_DURATION.slow },
];

function createTokenTable(): HTMLDivElement {
  const table = document.createElement("div");
  table.className = "flex flex-col divide-y-2 divide-ink rounded-xl border-2 border-ink bg-surface shadow-brutal";

  DURATION_ROWS.forEach(({ label, value }) => {
    const row = document.createElement("div");
    row.className = "flex items-center justify-between p-4 text-sm";

    const name = document.createElement("span");
    name.className = "font-mono text-ink";
    name.textContent = `MOTION_DURATION.${label}`;

    const meta = document.createElement("span");
    meta.className = "font-mono text-muted";
    meta.textContent = `${value}s · ${MOTION_EASE}`;

    row.append(name, meta);
    table.append(row);
  });

  return table;
}

function createStaggerDemo(): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-4";

  const boxes = document.createElement("div");
  boxes.className = "grid grid-cols-4 gap-3 sm:grid-cols-6";
  for (let i = 0; i < 6; i += 1) {
    const box = document.createElement("div");
    box.className = "h-12 rounded-md border-2 border-ink bg-accent";
    boxes.append(box);
  }

  const replayButton = createButton({
    label: "Replay stagger",
    variant: "neutral",
    icon: "arrow-right",
    onClick: () => staggerReveal(boxes.children),
  });

  wrapper.append(boxes, replayButton);
  return wrapper;
}

function createPressDemo(): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex items-center gap-4";

  const pressTarget = createButton({ label: "Press me", variant: "primary" });
  pressScale(pressTarget);

  const note = document.createElement("p");
  note.className = "text-sm text-muted";
  note.textContent = "Scales down on press, springs back on release.";

  wrapper.append(pressTarget, note);
  return wrapper;
}

export function createMotionSection(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-8";
  wrapper.append(createTokenTable(), createStaggerDemo(), createPressDemo());

  return createSection(
    "motion",
    "Motion",
    "GSAP-powered, reused from one utils module — fixed durations and one easing curve everywhere. Respects prefers-reduced-motion.",
    wrapper,
  );
}
