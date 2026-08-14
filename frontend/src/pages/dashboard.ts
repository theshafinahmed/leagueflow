import { createCard } from "@/components/ui/card";
import { createButton, createLinkButton } from "@/components/ui/button";
import { createEmptyState } from "@/components/ui/empty-state";
import { createIcon } from "@/components/icons/icon";
import { createAppHeader } from "@/components/layout/app-header";
import { fetchRandomQuote } from "@/services/quotes";
import type { User } from "@/types/user";
import type { Quote } from "@/types/quote";

function createQuickActions(): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "flex flex-wrap items-center gap-4";
  row.append(
    createLinkButton({ label: "Browse tournaments", href: "/tournaments", variant: "neutral", icon: "search" }),
    createLinkButton({ label: "Create tournament", href: "/tournaments/new", icon: "plus" }),
  );
  return row;
}

function createQuoteCard(initialQuote: Quote | null): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const header = document.createElement("div");
  header.className = "flex items-center justify-between gap-4";

  const eyebrow = document.createElement("div");
  eyebrow.className = "flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted";
  eyebrow.append(createIcon({ name: "quote", size: 16 }), document.createTextNode("Quote of the moment"));

  const refreshButton = createButton({ label: "New quote", variant: "ghost", size: "sm", icon: "refresh" });

  header.append(eyebrow, refreshButton);

  const text = document.createElement("p");
  text.className = "text-xl font-bold leading-snug text-ink sm:text-2xl";

  const author = document.createElement("p");
  author.className = "text-sm text-muted";

  function renderQuote(quote: Quote | null): void {
    text.textContent = quote ? `"${quote.text}"` : "No quotes yet.";
    author.textContent = quote?.author ? `— ${quote.author}` : "";
  }

  renderQuote(initialQuote);

  refreshButton.addEventListener("click", () => {
    void (async () => {
      refreshButton.disabled = true;
      try {
        renderQuote(await fetchRandomQuote());
      } catch {
        // Leave the existing quote showing — not worth interrupting the
        // dashboard over a failed refresh.
      } finally {
        refreshButton.disabled = false;
      }
    })();
  });

  card.append(header, text, author);
  return card;
}

function createEmptyMatchesGrid(): HTMLDivElement {
  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-4 md:grid-cols-2";

  grid.append(
    createEmptyState({
      icon: "calendar",
      title: "No upcoming matches",
      description: "Join or create a tournament to see your fixtures here.",
    }),
    createEmptyState({
      icon: "trophy",
      title: "No recent results",
      description: "Match results will show up here once games are played.",
    }),
  );

  return grid;
}

/** The real Home Dashboard — every logged-in user lands here at "/". */
export async function renderDashboardPage(user: User): Promise<HTMLElement> {
  const quote = await fetchRandomQuote().catch(() => null);

  const page = document.createElement("div");
  page.className = "min-h-screen bg-background";

  const main = document.createElement("main");
  main.className = "mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6";

  const greeting = document.createElement("h1");
  greeting.className = "text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl";
  greeting.textContent = `Welcome back, ${user.firstName}`;

  main.append(greeting, createQuickActions(), createQuoteCard(quote), createEmptyMatchesGrid());
  page.append(createAppHeader(user), main);
  return page;
}
