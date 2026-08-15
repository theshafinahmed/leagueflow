import { cx } from "@/utils/cx";
import { createVariants } from "@/utils/variants";
import { createIcon, type IconName } from "@/components/icons/icon";

export type ButtonVariant = "primary" | "accent" | "danger" | "neutral" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const PRESSABLE =
  "transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none";

export const buttonClasses = createVariants({
  base: cx(
    "inline-flex items-center justify-center rounded-md border-2 border-ink font-bold uppercase tracking-wide",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-40 disabled:shadow-none",
  ),
  variants: {
    variant: {
      primary: cx("bg-primary text-primary-foreground shadow-brutal hover:shadow-brutal-lg", PRESSABLE),
      accent: cx("bg-accent text-accent-foreground shadow-brutal hover:shadow-brutal-lg", PRESSABLE),
      danger: cx("bg-danger text-danger-foreground shadow-brutal hover:shadow-brutal-lg", PRESSABLE),
      neutral: cx("bg-surface text-ink shadow-brutal hover:shadow-brutal-lg", PRESSABLE),
      outline: "bg-transparent text-ink transition-colors duration-150 ease-out hover:bg-ink hover:text-background",
      ghost: "border-transparent bg-transparent text-ink transition-colors duration-150 ease-out hover:bg-ink/5",
    },
    size: {
      sm: "h-9 gap-1.5 px-4 text-xs",
      md: "h-11 gap-2 px-6 text-sm",
      lg: "h-14 gap-2.5 px-8 text-base",
    },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export interface ButtonProps {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: "left" | "right";
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
  onClick?: (event: MouseEvent) => void;
}

export function createButton(props: ButtonProps): HTMLButtonElement {
  const {
    label,
    variant,
    size,
    icon,
    iconPosition = "left",
    disabled = false,
    type = "button",
    className,
    onClick,
  } = props;

  const button = document.createElement("button");
  button.type = type;
  button.disabled = disabled;
  button.className = buttonClasses({ variant, size, className });

  const text = document.createElement("span");
  text.textContent = label;

  if (icon) {
    const iconEl = createIcon({ name: icon, size: size === "lg" ? 22 : 18 });
    button.append(...(iconPosition === "left" ? [iconEl, text] : [text, iconEl]));
  } else {
    button.append(text);
  }

  if (onClick) button.addEventListener("click", onClick);

  return button;
}

export interface LinkButtonProps {
  label: string;
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: "left" | "right";
  className?: string;
}

/**
 * Same look as `createButton`, but a real `<a>` — for navigation, not
 * actions. Keeps links as links so keyboard/screen-reader users and
 * "open in new tab" behave correctly. Add `data-link` handling is built in
 * so the app router intercepts it automatically.
 */
export function createLinkButton(props: LinkButtonProps): HTMLAnchorElement {
  const { label, href, variant, size, icon, iconPosition = "left", className } = props;

  const link = document.createElement("a");
  link.href = href;
  link.dataset.link = "";
  link.className = buttonClasses({ variant, size, className });

  const text = document.createElement("span");
  text.textContent = label;

  if (icon) {
    const iconEl = createIcon({ name: icon, size: size === "lg" ? 22 : 18 });
    link.append(...(iconPosition === "left" ? [iconEl, text] : [text, iconEl]));
  } else {
    link.append(text);
  }

  return link;
}
