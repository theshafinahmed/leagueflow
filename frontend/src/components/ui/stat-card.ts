import { cx } from "@/utils/cx";
import { createIcon, type IconName } from "@/components/icons/icon";

export interface StatCardProps {
  label: string;
  value: string;
  icon: IconName;
  className?: string;
}

export function createStatCard({ label, value, icon, className }: StatCardProps): HTMLDivElement {
  const card = document.createElement("div");
  card.className = cx(
    "flex items-center gap-4 rounded-xl border-2 border-ink bg-surface p-5 shadow-brutal",
    className,
  );

  const iconWrap = document.createElement("div");
  iconWrap.className =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-primary text-primary-foreground";
  iconWrap.append(createIcon({ name: icon, size: 20 }));

  const textWrap = document.createElement("div");

  const valueEl = document.createElement("p");
  valueEl.className = "text-2xl font-extrabold text-ink";
  valueEl.textContent = value;

  const labelEl = document.createElement("p");
  labelEl.className = "text-xs font-bold uppercase tracking-wide text-muted";
  labelEl.textContent = label;

  textWrap.append(valueEl, labelEl);
  card.append(iconWrap, textWrap);
  return card;
}
