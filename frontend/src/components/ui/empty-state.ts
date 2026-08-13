import { cx } from "@/utils/cx";
import { createIcon, type IconName } from "@/components/icons/icon";

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  description?: string;
  className?: string;
}

export function createEmptyState({ icon, title, description, className }: EmptyStateProps): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.className = cx(
    "flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-ink bg-surface p-10 text-center",
    className,
  );

  const iconWrap = document.createElement("div");
  iconWrap.className = "flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-background text-ink";
  iconWrap.append(createIcon({ name: icon, size: 24 }));

  const titleEl = document.createElement("p");
  titleEl.className = "text-sm font-extrabold uppercase tracking-wide text-ink";
  titleEl.textContent = title;

  wrapper.append(iconWrap, titleEl);

  if (description) {
    const descEl = document.createElement("p");
    descEl.className = "max-w-xs text-sm text-muted";
    descEl.textContent = description;
    wrapper.append(descEl);
  }

  return wrapper;
}
