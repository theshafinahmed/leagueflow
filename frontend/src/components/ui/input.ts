import { cx } from "@/utils/cx";

let fieldId = 0;

export interface InputFieldProps {
  label: string;
  name?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "search" | "date" | "time";
  helpText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  minLength?: number;
  className?: string;
}

export function createInputField(props: InputFieldProps): HTMLDivElement {
  const {
    label,
    name,
    placeholder,
    type = "text",
    helpText,
    error,
    disabled = false,
    required = false,
    minLength,
    className,
  } = props;
  const id = `field-${++fieldId}`;

  const wrapper = document.createElement("div");
  wrapper.className = cx("flex flex-col gap-1.5", className);

  const labelEl = document.createElement("label");
  labelEl.htmlFor = id;
  labelEl.className = "text-xs font-bold uppercase tracking-wide text-ink";
  labelEl.textContent = label;

  const input = document.createElement("input");
  input.id = id;
  if (name) input.name = name;
  input.type = type;
  input.placeholder = placeholder ?? "";
  input.disabled = disabled;
  input.required = required;
  if (minLength) input.minLength = minLength;
  if (error) input.setAttribute("aria-invalid", "true");
  input.className = cx(
    "h-11 rounded-md border-2 border-ink bg-surface px-4 text-sm text-ink placeholder:text-muted",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:opacity-40",
    error && "border-danger",
  );

  wrapper.append(labelEl, input);

  if (error) {
    const errorEl = document.createElement("p");
    errorEl.className = "text-xs font-semibold text-danger";
    errorEl.textContent = error;
    wrapper.append(errorEl);
  } else if (helpText) {
    const helpEl = document.createElement("p");
    helpEl.className = "text-xs text-muted";
    helpEl.textContent = helpText;
    wrapper.append(helpEl);
  }

  return wrapper;
}
