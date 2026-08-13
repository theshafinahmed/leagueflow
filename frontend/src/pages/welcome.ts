import { createButton } from "@/components/ui/button";
import { createCard } from "@/components/ui/card";
import { logout } from "@/services/auth";
import { setSession } from "@/state/session";
import { navigate } from "@/router/router";
import type { User } from "@/types/user";

/**
 * Temporary placeholder for a logged-in user's home — just enough to prove
 * sign up / log in / log out work end to end. The real Dashboard is its
 * own future feature.
 */
export function renderWelcomePage(user: User): HTMLElement {
  const page = document.createElement("div");
  page.className = "flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 py-12 text-center";

  const card = createCard();
  card.className += " flex w-full max-w-md flex-col items-center gap-4";

  const eyebrow = document.createElement("p");
  eyebrow.className = "text-xs font-bold uppercase tracking-wide text-muted";
  eyebrow.textContent = "Logged in as";

  const name = document.createElement("h1");
  name.className = "text-2xl font-extrabold uppercase tracking-tight text-ink";
  name.textContent = `${user.firstName} ${user.lastName}`;

  const note = document.createElement("p");
  note.className = "text-sm text-muted";
  note.textContent = "The real dashboard is a future feature — this just proves sign up and login work end to end.";

  const logoutButton = createButton({
    label: "Log out",
    variant: "outline",
    onClick: () => {
      void (async () => {
        logoutButton.disabled = true;
        await logout();
        setSession(null);
        navigate("/login");
      })();
    },
  });

  card.append(eyebrow, name, note, logoutButton);
  page.append(card);
  return page;
}
