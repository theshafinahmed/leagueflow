/**
 * Shared visual shell for Login and Sign Up — a centered card with the
 * brand, a heading, the form itself, and a footer link. Keeps the two pages
 * from repeating the same layout markup.
 */
export interface AuthShellProps {
  title: string;
  description: string;
  content: HTMLElement;
  footer: HTMLElement;
}

export function createAuthShell({ title, description, content, footer }: AuthShellProps): HTMLDivElement {
  const page = document.createElement("div");
  page.className = "flex min-h-screen items-center justify-center bg-background px-4 py-12";

  const card = document.createElement("div");
  card.className = "w-full max-w-md rounded-xl border-2 border-ink bg-surface p-8 shadow-brutal-lg";

  const brand = document.createElement("a");
  brand.href = "/";
  brand.dataset.link = "";
  brand.className = "mb-6 inline-block text-lg font-extrabold uppercase tracking-tight text-ink";
  brand.textContent = "LeagueFlow";

  const heading = document.createElement("h1");
  heading.className = "text-2xl font-extrabold uppercase tracking-tight text-ink";
  heading.textContent = title;

  const desc = document.createElement("p");
  desc.className = "mt-2 text-sm text-muted";
  desc.textContent = description;

  const contentWrap = document.createElement("div");
  contentWrap.className = "mt-6";
  contentWrap.append(content);

  const footerWrap = document.createElement("div");
  footerWrap.className = "mt-6 border-t-2 border-ink pt-6 text-sm";
  footerWrap.append(footer);

  card.append(brand, heading, desc, contentWrap, footerWrap);
  page.append(card);
  return page;
}

/** The "New here? Create an account" / "Already have one? Log in" line. */
export function createAuthFooterLink(leadText: string, linkText: string, href: string): HTMLParagraphElement {
  const footer = document.createElement("p");
  footer.className = "text-muted";

  const link = document.createElement("a");
  link.href = href;
  link.dataset.link = "";
  link.className = "font-bold text-ink underline underline-offset-2";
  link.textContent = linkText;

  footer.append(`${leadText} `, link);
  return footer;
}
