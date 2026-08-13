import { cx } from "@/utils/cx";

let selectId = 0;

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectFieldProps {
  label: string;
  name?: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function createSelectField(props: SelectFieldProps): HTMLDivElement {
  const { label, name, options, placeholder, disabled = false, required = false, className } = props;
  const id = `select-${++selectId}`;

  const wrapper = document.createElement("div");
  wrapper.className = cx("flex flex-col gap-1.5", className);

  const labelEl = document.createElement("label");
  labelEl.htmlFor = id;
  labelEl.className = "text-xs font-bold uppercase tracking-wide text-ink";
  labelEl.textContent = label;

  const select = document.createElement("select");
  select.id = id;
  if (name) select.name = name;
  select.disabled = disabled;
  select.required = required;
  select.className = cx(
    "h-11 rounded-md border-2 border-ink bg-surface px-4 text-sm text-ink",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:opacity-40",
  );

  if (placeholder) {
    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.textContent = placeholder;
    placeholderOption.disabled = true;
    placeholderOption.selected = true;
    select.append(placeholderOption);
  }

  for (const option of options) {
    const optionEl = document.createElement("option");
    optionEl.value = option.value;
    optionEl.textContent = option.label;
    select.append(optionEl);
  }

  wrapper.append(labelEl, select);
  return wrapper;
}
