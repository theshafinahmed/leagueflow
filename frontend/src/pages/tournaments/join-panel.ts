import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createButton } from "@/components/ui/button";
import { createSelectField } from "@/components/ui/select";
import { createInputField } from "@/components/ui/input";
import { createAlert } from "@/components/ui/alert";
import { createJoinRequest, cancelJoinRequest } from "@/services/join-requests";
import { ApiError } from "@/services/api";
import type { JoinRequest } from "@/types/join-request";

const JOINABLE_ROLES = ["Player", "Coach", "Viewer"];

function createPendingCard(request: JoinRequest, onChange: () => void): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-3";

  const row = document.createElement("div");
  row.className = "flex flex-wrap items-center justify-between gap-3";

  const label = document.createElement("p");
  label.className = "text-sm font-bold text-ink";
  label.append(`Your request to join as `, createBadge({ label: request.role, tone: "accent" }), ` is pending.`);

  const cancelButton = createButton({
    label: "Cancel request",
    variant: "outline",
    size: "sm",
    onClick: () => {
      void (async () => {
        cancelButton.disabled = true;
        try {
          await cancelJoinRequest(request.id);
          onChange();
        } catch {
          cancelButton.disabled = false;
        }
      })();
    },
  });

  row.append(label, cancelButton);
  card.append(row);
  return card;
}

function createRequestForm(tournamentId: number, onChange: () => void): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-4";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = "Join this tournament";

  const form = document.createElement("form");
  form.className = "flex flex-col gap-4";

  const errorHost = document.createElement("div");

  form.append(
    createSelectField({
      label: "Join as",
      name: "role",
      options: JOINABLE_ROLES.map((role) => ({ label: role, value: role })),
      required: true,
    }),
    createInputField({ label: "Message (optional)", name: "message", placeholder: "Tell the organizer a bit about yourself" }),
    errorHost,
    createButton({ label: "Send request", type: "submit" }),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorHost.replaceChildren();

    const submitButton = form.querySelector("button[type=submit]");
    if (submitButton instanceof HTMLButtonElement) submitButton.disabled = true;

    const data = new FormData(form);

    try {
      await createJoinRequest(tournamentId, {
        role: String(data.get("role") ?? ""),
        message: String(data.get("message") ?? "") || undefined,
      });
      onChange();
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
      errorHost.append(createAlert({ tone: "danger", title: "Couldn't send request", description: message }));
    } finally {
      if (submitButton instanceof HTMLButtonElement) submitButton.disabled = false;
    }
  });

  card.append(heading, form);
  return card;
}

export function createJoinPanel(
  tournamentId: number,
  viewerJoinRequest: JoinRequest | null,
  onChange: () => void,
): HTMLDivElement {
  if (viewerJoinRequest?.status === "pending") {
    return createPendingCard(viewerJoinRequest, onChange);
  }

  return createRequestForm(tournamentId, onChange);
}
