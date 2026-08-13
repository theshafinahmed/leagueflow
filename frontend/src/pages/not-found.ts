import { createLinkButton } from "@/components/ui/button";

export function renderNotFoundPage(): HTMLElement {
  const page = document.createElement("div");
  page.className = "flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center";

  const code = document.createElement("p");
  code.className = "text-5xl font-extrabold text-ink";
  code.textContent = "404";

  const message = document.createElement("p");
  message.className = "text-sm text-muted";
  message.textContent = "That page doesn't exist.";

  page.append(code, message, createLinkButton({ label: "Back home", href: "/" }));
  return page;
}
