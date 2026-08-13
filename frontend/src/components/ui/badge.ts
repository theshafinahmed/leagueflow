import { createVariants } from "@/utils/variants";

export type BadgeTone = "neutral" | "primary" | "accent" | "danger";

const badgeClasses = createVariants({
  base: "inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-bold uppercase tracking-wide",
  variants: {
    tone: {
      neutral: "bg-surface text-ink",
      primary: "bg-primary text-primary-foreground",
      accent: "bg-accent text-accent-foreground",
      danger: "bg-danger text-danger-foreground",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

export function createBadge({ label, tone, className }: BadgeProps): HTMLSpanElement {
  const badge = document.createElement("span");
  badge.className = badgeClasses({ tone, className });
  badge.textContent = label;
  return badge;
}
