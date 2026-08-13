import { cx } from "@/utils/cx";

export type SpinnerSize = "sm" | "md" | "lg";

const SPINNER_SIZE_CLASSES: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-4",
};

export interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

export function createSpinner({ size = "md", label = "Loading", className }: SpinnerProps = {}): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.setAttribute("role", "status");
  wrapper.className = cx("inline-flex items-center gap-2", className);

  const spinner = document.createElement("span");
  spinner.className = cx(
    "inline-block animate-spin rounded-full border-ink border-t-transparent",
    SPINNER_SIZE_CLASSES[size],
  );

  const srLabel = document.createElement("span");
  srLabel.className = "sr-only";
  srLabel.textContent = label;

  wrapper.append(spinner, srLabel);
  return wrapper;
}
