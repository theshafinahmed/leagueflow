import { cx } from "@/utils/cx";
import { createIcon } from "@/components/icons/icon";

let checkboxId = 0;

export interface CheckboxProps {
  label: string;
  checked?: boolean;
  disabled?: boolean;
  className?: string;
  onChange?: (checked: boolean) => void;
}

/**
 * A native checkbox is kept (visually hidden via `peer sr-only`) so keyboard
 * and screen-reader behavior stay correct; the visible box is a sibling that
 * reacts to it purely through Tailwind's `peer-*` variants — no inline
 * styles, no JS-driven class toggling for the visual state.
 */
export function createCheckbox(props: CheckboxProps): HTMLLabelElement {
  const { label, checked = false, disabled = false, className, onChange } = props;
  const id = `checkbox-${++checkboxId}`;

  const wrapper = document.createElement("label");
  wrapper.htmlFor = id;
  wrapper.className = cx(
    "inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink",
    disabled && "cursor-not-allowed opacity-40",
    className,
  );

  const input = document.createElement("input");
  input.id = id;
  input.type = "checkbox";
  input.checked = checked;
  input.disabled = disabled;
  input.className = "peer sr-only";
  if (onChange) input.addEventListener("change", () => onChange(input.checked));

  const box = document.createElement("span");
  box.setAttribute("aria-hidden", "true");
  box.className = cx(
    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-surface text-surface",
    "peer-checked:bg-primary peer-checked:text-primary-foreground",
    "peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
  );
  box.append(createIcon({ name: "check", size: 14 }));

  const text = document.createElement("span");
  text.textContent = label;

  wrapper.append(input, box, text);
  return wrapper;
}
