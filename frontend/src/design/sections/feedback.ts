import { createAlert, type AlertTone } from "@/components/ui/alert";
import { createSpinner } from "@/components/ui/spinner";
import { createEmptyState } from "@/components/ui/empty-state";
import { createSection } from "../section-shell";

const ALERTS: { tone: AlertTone; title: string; description: string }[] = [
  { tone: "neutral", title: "Notice", description: "Fixtures for Round 3 have been published." },
  { tone: "primary", title: "Request accepted", description: "You've joined District Cup 2026 as a Viewer." },
  { tone: "accent", title: "Match starting soon", description: "Riverside FC vs Northside United kicks off in 30 minutes." },
  { tone: "danger", title: "Join request rejected", description: "The organizer declined your request to join this tournament." },
];

export function createFeedbackSection(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-8";

  const alertStack = document.createElement("div");
  alertStack.className = "flex flex-col gap-3";
  ALERTS.forEach((alert) => alertStack.append(createAlert(alert)));

  const spinnerRow = document.createElement("div");
  spinnerRow.className = "flex flex-wrap items-center gap-6";
  spinnerRow.append(createSpinner({ size: "sm" }), createSpinner({ size: "md" }), createSpinner({ size: "lg" }));

  const emptyState = createEmptyState({
    icon: "trophy",
    title: "No tournaments yet",
    description: "Create your first tournament to start inviting teams and scheduling matches.",
  });

  wrapper.append(alertStack, spinnerRow, emptyState);

  return createSection(
    "feedback",
    "Feedback",
    "Alerts, loading spinners, and empty states — the same four tones as badges carry through here for consistency.",
    wrapper,
  );
}
