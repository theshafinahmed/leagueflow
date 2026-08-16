import { createIcon } from "@/components/icons/icon";
import { fadeIn } from "@/utils/animations";
import { buttonClasses, type ButtonVariant, type ButtonSize } from "./button";

export interface ModalProps {
  title: string;
  description?: string;
  content?: HTMLElement;
  /** Alternative to `content` for dialogs that need to close themselves (e.g. a Cancel button). */
  renderContent?: (close: () => void) => HTMLElement;
  /** Default trigger is a text button. Set this for e.g. an icon-only trigger. */
  triggerLabel?: string;
  /** Alternative to `triggerLabel` for a fully custom trigger element (e.g. an icon button with a badge). */
  renderTrigger?: (open: () => void) => HTMLElement;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
}

export function createModal({
  title,
  description,
  content,
  renderContent,
  triggerLabel,
  renderTrigger,
  triggerVariant = "primary",
  triggerSize = "md",
}: ModalProps): HTMLDivElement {
  const root = document.createElement("div");

  const overlay = document.createElement("div");
  overlay.className = "fixed inset-0 z-50 hidden items-center justify-center bg-ink/50 p-4";

  const dialog = document.createElement("div");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "modal-title");
  dialog.className = "w-full max-w-md rounded-xl border-2 border-ink bg-surface p-6 shadow-brutal-lg";

  const header = document.createElement("div");
  header.className = "mb-4 flex items-start justify-between gap-4";

  const titleEl = document.createElement("h3");
  titleEl.id = "modal-title";
  titleEl.className = "text-lg font-extrabold uppercase tracking-wide text-ink";
  titleEl.textContent = title;

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close dialog");
  closeButton.className =
    "rounded-md border-2 border-ink p-1 text-ink transition-colors duration-150 ease-out hover:bg-ink hover:text-background";
  closeButton.append(createIcon({ name: "close", size: 16 }));

  header.append(titleEl, closeButton);
  dialog.append(header);

  if (description) {
    const descEl = document.createElement("p");
    descEl.className = "mb-4 text-sm text-muted";
    descEl.textContent = description;
    dialog.append(descEl);
  }

  function open(): void {
    overlay.classList.remove("hidden");
    overlay.classList.add("flex");
    fadeIn(dialog);
    closeButton.focus();
  }

  function close(): void {
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
    trigger.focus();
  }

  if (content) dialog.append(content);
  if (renderContent) dialog.append(renderContent(close));

  const trigger = renderTrigger
    ? renderTrigger(open)
    : (() => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = triggerLabel ?? "";
        button.className = buttonClasses({ variant: triggerVariant, size: triggerSize });
        button.addEventListener("click", open);
        return button;
      })();

  overlay.append(dialog);
  root.append(trigger, overlay);

  closeButton.addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.classList.contains("hidden")) close();
  });

  return root;
}
