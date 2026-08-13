import { cx } from "@/utils/cx";

export interface CardProps {
  className?: string;
  padded?: boolean;
}

export function createCard({ className, padded = true }: CardProps = {}): HTMLDivElement {
  const card = document.createElement("div");
  card.className = cx("rounded-xl border-2 border-ink bg-surface shadow-brutal", padded && "p-6", className);
  return card;
}
