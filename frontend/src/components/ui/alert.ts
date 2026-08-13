import { createVariants } from "@/utils/variants";
import { createIcon, type IconName } from "@/components/icons/icon";

export type AlertTone = "neutral" | "primary" | "accent" | "danger";

const alertClasses = createVariants({
  base: "flex items-start gap-3 rounded-xl border-2 border-ink p-4",
  variants: {
    tone: {
      neutral: "bg-surface text-ink",
      primary: "bg-primary/10 text-ink",
      accent: "bg-accent/10 text-ink",
      danger: "bg-danger/10 text-ink",
    },
  },
  defaultVariants: { tone: "neutral" },
});

const TONE_ICON: Record<AlertTone, IconName> = {
  neutral: "bell",
  primary: "check",
  accent: "star",
  danger: "close",
};

export interface AlertProps {
  title: string;
  description?: string;
  tone?: AlertTone;
  className?: string;
}

export function createAlert({ title, description, tone = "neutral", className }: AlertProps): HTMLDivElement {
  const alert = document.createElement("div");
  alert.className = alertClasses({ tone, className });
  alert.setAttribute("role", tone === "danger" ? "alert" : "status");

  const iconEl = createIcon({ name: TONE_ICON[tone], size: 20, className: "mt-0.5 shrink-0" });

  const content = document.createElement("div");
  content.className = "flex flex-col gap-1";

  const titleEl = document.createElement("p");
  titleEl.className = "text-sm font-bold uppercase tracking-wide";
  titleEl.textContent = title;
  content.append(titleEl);

  if (description) {
    const descEl = document.createElement("p");
    descEl.className = "text-sm text-muted";
    descEl.textContent = description;
    content.append(descEl);
  }

  alert.append(iconEl, content);
  return alert;
}
