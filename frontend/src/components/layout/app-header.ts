import { createButton } from "@/components/ui/button";
import { createAvatar } from "@/components/ui/avatar";
import { createNotificationBell } from "./notification-bell";
import { logout } from "@/services/auth";
import { setSession } from "@/state/session";
import { navigate } from "@/router/router";
import type { User } from "@/types/user";

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: "Dashboard", href: "/" },
  { label: "Tournaments", href: "/tournaments" },
];

/**
 * Shared top bar for every logged-in page — brand, nav, user avatar/name,
 * and log out. New nav links get added here as their pages are built.
 */
export function createAppHeader(user: User): HTMLElement {
  const header = document.createElement("header");
  header.className = "border-b-2 border-ink bg-surface";

  const inner = document.createElement("div");
  inner.className = "mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6";

  const brand = document.createElement("a");
  brand.href = "/";
  brand.dataset.link = "";
  brand.className = "text-lg font-extrabold uppercase tracking-tight text-ink";
  brand.textContent = "LeagueFlow";

  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Main");
  nav.className = "flex items-center gap-5";

  const navLinks = user.admin ? [...NAV_LINKS, { label: "Admin", href: "/admin" }] : NAV_LINKS;

  navLinks.forEach((link) => {
    const anchor = document.createElement("a");
    anchor.href = link.href;
    anchor.dataset.link = "";
    anchor.className =
      "text-xs font-bold uppercase tracking-wide text-muted transition-colors duration-150 ease-out hover:text-ink";
    anchor.textContent = link.label;
    nav.append(anchor);
  });

  const account = document.createElement("div");
  account.className = "flex items-center gap-3";

  const name = document.createElement("span");
  name.className = "hidden text-sm font-bold uppercase tracking-wide text-ink sm:inline";
  name.textContent = `${user.firstName} ${user.lastName}`;

  const logoutButton = createButton({
    label: "Log out",
    variant: "outline",
    size: "sm",
    onClick: () => {
      void (async () => {
        logoutButton.disabled = true;
        await logout();
        setSession(null);
        navigate("/login");
      })();
    },
  });

  account.append(
    createNotificationBell(),
    createAvatar({ name: `${user.firstName} ${user.lastName}`, size: "sm" }),
    name,
    logoutButton,
  );
  inner.append(brand, nav, account);
  header.append(inner);
  return header;
}
