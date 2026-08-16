import { createModal } from "@/components/ui/modal";
import { createIcon } from "@/components/icons/icon";
import { createButton } from "@/components/ui/button";
import { createEmptyState } from "@/components/ui/empty-state";
import { createAlert } from "@/components/ui/alert";
import { createSpinner } from "@/components/ui/spinner";
import { cx } from "@/utils/cx";
import { formatDateTime } from "@/utils/format";
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from "@/services/notifications";
import type { AppNotification } from "@/types/notification";

function updateBadge(badge: HTMLSpanElement, count: number): void {
  if (count > 0) {
    badge.textContent = count > 9 ? "9+" : String(count);
    badge.classList.remove("hidden");
    badge.classList.add("flex");
  } else {
    badge.classList.add("hidden");
    badge.classList.remove("flex");
  }
}

function createNotificationRow(notification: AppNotification, onChange: () => void): HTMLButtonElement | HTMLDivElement {
  const content = document.createElement("p");
  content.className = "text-sm text-ink";
  content.textContent = notification.content;

  const meta = document.createElement("p");
  meta.className = "text-xs text-muted";
  meta.textContent = formatDateTime(notification.createdAt);

  if (notification.isRead) {
    const row = document.createElement("div");
    row.className = "flex flex-col gap-1 py-3";
    row.append(content, meta);
    return row;
  }

  const row = document.createElement("button");
  row.type = "button";
  row.className = "flex w-full flex-col items-start gap-1 bg-accent/10 py-3 text-left transition-colors duration-150 ease-out hover:bg-accent/20";
  row.append(content, meta);
  row.addEventListener("click", () => {
    void (async () => {
      row.disabled = true;
      await markNotificationRead(notification.id);
      onChange();
    })();
  });

  return row;
}

export function createNotificationBell(): HTMLDivElement {
  const panelHost = document.createElement("div");

  const badge = document.createElement("span");
  badge.className = cx(
    "absolute -right-1.5 -top-1.5 hidden h-5 min-w-5 items-center justify-center rounded-full",
    "border-2 border-ink bg-danger px-1 text-xs font-extrabold text-danger-foreground",
  );

  async function refresh(): Promise<void> {
    panelHost.replaceChildren(createSpinner({ size: "sm" }));

    try {
      const { notifications, unreadCount } = await fetchNotifications();
      updateBadge(badge, unreadCount);

      if (notifications.length === 0) {
        panelHost.replaceChildren(
          createEmptyState({
            icon: "bell",
            title: "No notifications yet",
            description: "You'll see updates about your tournaments here.",
          }),
        );
        return;
      }

      const wrapper = document.createElement("div");
      wrapper.className = "flex max-h-96 flex-col gap-3";

      if (unreadCount > 0) {
        wrapper.append(
          createButton({
            label: "Mark all as read",
            variant: "ghost",
            size: "sm",
            className: "self-start",
            onClick: () => {
              void (async () => {
                await markAllNotificationsRead();
                void refresh();
              })();
            },
          }),
        );
      }

      const list = document.createElement("div");
      list.className = "flex flex-col divide-y-2 divide-ink overflow-y-auto";
      notifications.forEach((notification) => list.append(createNotificationRow(notification, () => void refresh())));
      wrapper.append(list);

      panelHost.replaceChildren(wrapper);
    } catch {
      panelHost.replaceChildren(
        createAlert({
          tone: "danger",
          title: "Couldn't load notifications",
          description: "Check that the server is running.",
        }),
      );
    }
  }

  const modal = createModal({
    title: "Notifications",
    content: panelHost,
    renderTrigger: (open) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "Notifications");
      button.className =
        "relative rounded-md border-2 border-ink p-2 text-ink transition-colors duration-150 ease-out hover:bg-ink hover:text-background";
      button.append(createIcon({ name: "bell", size: 18 }), badge);
      button.addEventListener("click", () => {
        open();
        void refresh();
      });
      return button;
    },
  });

  void refresh();

  return modal;
}
