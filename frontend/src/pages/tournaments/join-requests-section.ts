import { createCard } from "@/components/ui/card";
import { createBadge } from "@/components/ui/badge";
import { createButton } from "@/components/ui/button";
import { acceptJoinRequest, rejectJoinRequest } from "@/services/join-requests";
import type { PendingJoinRequest } from "@/types/join-request";

function createRequestRow(request: PendingJoinRequest, onChange: () => void): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between";

  const info = document.createElement("div");
  info.className = "flex flex-col gap-1";

  const nameRow = document.createElement("div");
  nameRow.className = "flex items-center gap-2";
  const name = document.createElement("span");
  name.className = "text-sm font-bold text-ink";
  name.textContent = request.name;
  nameRow.append(name, createBadge({ label: `as ${request.role}`, tone: "accent" }));

  info.append(nameRow);

  if (request.message) {
    const message = document.createElement("p");
    message.className = "text-sm text-muted";
    message.textContent = `"${request.message}"`;
    info.append(message);
  }

  const actions = document.createElement("div");
  actions.className = "flex items-center gap-2";

  const acceptButton = createButton({
    label: "Accept",
    size: "sm",
    onClick: () => {
      void (async () => {
        acceptButton.disabled = true;
        rejectButton.disabled = true;
        try {
          await acceptJoinRequest(request.id);
          onChange();
        } catch {
          acceptButton.disabled = false;
          rejectButton.disabled = false;
        }
      })();
    },
  });

  const rejectButton = createButton({
    label: "Reject",
    variant: "outline",
    size: "sm",
    onClick: () => {
      void (async () => {
        acceptButton.disabled = true;
        rejectButton.disabled = true;
        try {
          await rejectJoinRequest(request.id);
          onChange();
        } catch {
          acceptButton.disabled = false;
          rejectButton.disabled = false;
        }
      })();
    },
  });

  actions.append(acceptButton, rejectButton);
  row.append(info, actions);
  return row;
}

export function createJoinRequestsSection(requests: PendingJoinRequest[], onChange: () => void): HTMLDivElement | null {
  if (requests.length === 0) return null;

  const card = createCard();
  card.className += " flex flex-col gap-1";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = `Join Requests (${requests.length})`;

  const list = document.createElement("div");
  list.className = "flex flex-col divide-y-2 divide-ink";
  requests.forEach((request) => list.append(createRequestRow(request, onChange)));

  card.append(heading, list);
  return card;
}
