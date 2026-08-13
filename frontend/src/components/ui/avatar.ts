import { cx } from "@/utils/cx";

export type AvatarSize = "sm" | "md" | "lg";

const AVATAR_SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
};

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  className?: string;
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "");

  return initials.join("") || "?";
}

export function createAvatar({ name, size = "md", className }: AvatarProps): HTMLDivElement {
  const avatar = document.createElement("div");
  avatar.className = cx(
    "inline-flex shrink-0 items-center justify-center rounded-full border-2 border-ink bg-accent font-extrabold text-accent-foreground",
    AVATAR_SIZE_CLASSES[size],
    className,
  );
  avatar.textContent = getInitials(name);
  avatar.setAttribute("aria-hidden", "true");
  avatar.title = name;
  return avatar;
}
