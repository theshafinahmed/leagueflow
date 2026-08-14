/**
 * Minimal line-icon set, hand-authored as inline SVG (no icon package).
 * Every icon shares a 24x24 grid, 2px stroke, and `currentColor` so it
 * inherits text color — keeps icons consistent wherever they're used.
 */
export type IconName =
  | "trophy"
  | "whistle"
  | "users"
  | "calendar"
  | "shield"
  | "flag"
  | "star"
  | "chevron-right"
  | "chevron-down"
  | "close"
  | "check"
  | "plus"
  | "search"
  | "bell"
  | "arrow-right"
  | "refresh"
  | "quote";

const ICON_PATHS: Record<IconName, string> = {
  trophy:
    '<path d="M8 4h8v4a4 4 0 0 1-4 4 4 4 0 0 1-4-4V4Z"/><path d="M8 5H5a3 3 0 0 0 3 3"/><path d="M16 5h3a3 3 0 0 1-3 3"/><path d="M12 12v3"/><path d="M9 20h6"/><path d="M10 17h4v3h-4z"/>',
  whistle:
    '<circle cx="8" cy="14" r="4"/><path d="M12 14h8v-2a2 2 0 0 0-2-2h-2"/><circle cx="8" cy="14" r="1" fill="currentColor" stroke="none"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14c2.9.4 5.5 2.6 5.5 6"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6l7-3Z"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>',
  star: '<path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.5-4 6-.6L12 3Z"/>',
  "chevron-right": '<path d="M9 5l7 7-7 7"/>',
  "chevron-down": '<path d="M5 9l7 7 7-7"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  check: '<path d="M5 12l5 5L19 7"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  "arrow-right": '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
  quote:
    '<path d="M7 8a3 3 0 0 0-3 3v5h5v-5H7a1 1 0 0 1 1-1V8Z"/><path d="M16 8a3 3 0 0 0-3 3v5h5v-5h-2a1 1 0 0 1 1-1V8Z"/>',
};

export interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export function createIcon({ name, size = 20, className = "" }: IconProps): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  if (className) svg.setAttribute("class", className);
  svg.innerHTML = ICON_PATHS[name];
  return svg;
}

export const ICON_NAMES = Object.keys(ICON_PATHS) as IconName[];
