import { createModal } from "./modal";
import { createButton, type ButtonVariant, type ButtonSize } from "./button";
import { createAlert } from "./alert";
import { ApiError } from "@/services/api";

export interface ConfirmModalProps {
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void>;
}

/**
 * An in-app "are you sure?" dialog for destructive actions — used instead
 * of `window.confirm()`, which browsers can silently suppress after
 * repeated use and which doesn't match the rest of the UI anyway.
 */
export function createConfirmModal({
  triggerLabel,
  triggerVariant = "ghost",
  triggerSize = "sm",
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
}: ConfirmModalProps): HTMLDivElement {
  return createModal({
    title,
    triggerLabel,
    triggerVariant,
    triggerSize,
    renderContent: (close) => {
      const wrapper = document.createElement("div");
      wrapper.className = "flex flex-col gap-4";

      const messageEl = document.createElement("p");
      messageEl.className = "text-sm text-muted";
      messageEl.textContent = message;

      const errorHost = document.createElement("div");

      const actions = document.createElement("div");
      actions.className = "flex items-center justify-end gap-2";

      const cancelButton = createButton({ label: "Cancel", variant: "outline", size: "sm", onClick: close });

      const confirmButton = createButton({
        label: confirmLabel,
        variant: "danger",
        size: "sm",
        onClick: () => {
          void (async () => {
            errorHost.replaceChildren();
            confirmButton.disabled = true;
            cancelButton.disabled = true;
            try {
              await onConfirm();
            } catch (error) {
              const description = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
              errorHost.append(createAlert({ tone: "danger", title: "Couldn't complete this action", description }));
              confirmButton.disabled = false;
              cancelButton.disabled = false;
            }
          })();
        },
      });

      actions.append(cancelButton, confirmButton);
      wrapper.append(messageEl, errorHost, actions);
      return wrapper;
    },
  });
}
