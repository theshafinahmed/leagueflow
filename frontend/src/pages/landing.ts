import { createLinkButton } from "@/components/ui/button";

export function renderLandingPage(): HTMLElement {
  const page = document.createElement("div");
  page.className = "flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-12 text-center";

  const eyebrow = document.createElement("span");
  eyebrow.className =
    "rounded-full border-2 border-ink bg-accent px-4 py-1 text-xs font-bold uppercase tracking-wide text-accent-foreground";
  eyebrow.textContent = "Football Tournament Management";

  const heading = document.createElement("h1");
  heading.className = "max-w-xl text-4xl font-extrabold uppercase tracking-tight text-ink sm:text-5xl";
  heading.textContent = "Run your tournament from kickoff to final whistle.";

  const actions = document.createElement("div");
  actions.className = "flex flex-wrap items-center justify-center gap-4";
  actions.append(
    createLinkButton({ label: "Log in", href: "/login", variant: "neutral" }),
    createLinkButton({ label: "Sign up", href: "/signup", variant: "primary", icon: "arrow-right", iconPosition: "right" }),
  );

  page.append(eyebrow, heading, actions);
  return page;
}
