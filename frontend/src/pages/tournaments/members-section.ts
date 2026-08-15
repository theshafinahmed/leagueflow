import { createCard } from "@/components/ui/card";
import { createAvatar } from "@/components/ui/avatar";
import { createBadge } from "@/components/ui/badge";
import { createButton } from "@/components/ui/button";
import { createSelectField } from "@/components/ui/select";
import { updateMemberRole, removeMember } from "@/services/members";
import type { Member } from "@/types/member";

const ASSIGNABLE_ROLES = ["Organizer", "Coach", "Player", "Viewer"];

function createMemberRow(member: Member, isOrganizer: boolean, viewerUserId: number, onChange: () => void): HTMLDivElement {
  const row = document.createElement("div");
  row.className = "flex flex-wrap items-center justify-between gap-3 py-3";

  const identity = document.createElement("div");
  identity.className = "flex items-center gap-3";
  identity.append(createAvatar({ name: member.name, size: "sm" }));

  const name = document.createElement("span");
  name.className = "text-sm font-bold text-ink";
  name.textContent = member.name;
  identity.append(name);

  row.append(identity);

  const isSelf = member.userId === viewerUserId;

  if (isOrganizer && !isSelf) {
    const controls = document.createElement("div");
    controls.className = "flex items-center gap-2";

    const roleField = createSelectField({
      label: "Role",
      options: ASSIGNABLE_ROLES.map((role) => ({ label: role, value: role })),
      className: "w-36",
    });
    const roleSelectLabel = roleField.querySelector("label");
    roleSelectLabel?.classList.add("sr-only");
    const roleSelect = roleField.querySelector("select");
    if (roleSelect) roleSelect.value = member.role;

    roleSelect?.addEventListener("change", () => {
      void (async () => {
        if (!roleSelect.value) return;
        roleSelect.disabled = true;
        try {
          await updateMemberRole(member.id, roleSelect.value);
          onChange();
        } catch {
          roleSelect.value = member.role;
          roleSelect.disabled = false;
        }
      })();
    });

    const removeButton = createButton({
      label: "Remove",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        if (!window.confirm(`Remove ${member.name} from this tournament?`)) return;
        void (async () => {
          removeButton.disabled = true;
          try {
            await removeMember(member.id);
            onChange();
          } catch {
            removeButton.disabled = false;
          }
        })();
      },
    });

    controls.append(roleField, removeButton);
    row.append(controls);
  } else {
    row.append(createBadge({ label: member.role, tone: member.role === "Organizer" ? "primary" : "neutral" }));
  }

  return row;
}

export function createMembersSection(
  members: Member[],
  isOrganizer: boolean,
  viewerUserId: number,
  onChange: () => void,
): HTMLDivElement {
  const card = createCard();
  card.className += " flex flex-col gap-1";

  const heading = document.createElement("p");
  heading.className = "text-sm font-bold uppercase tracking-wide text-ink";
  heading.textContent = `Members (${members.length})`;

  const list = document.createElement("div");
  list.className = "flex flex-col divide-y-2 divide-ink";
  members.forEach((member) => list.append(createMemberRow(member, isOrganizer, viewerUserId, onChange)));

  card.append(heading, list);
  return card;
}
