import { createButton, type ButtonVariant, type ButtonSize } from "@/components/ui/button";
import { createSection } from "../section-shell";

const VARIANTS: ButtonVariant[] = ["primary", "accent", "danger", "neutral", "outline", "ghost"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];

export function createButtonSection(): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col gap-8";

  const variantRow = document.createElement("div");
  variantRow.className = "flex flex-wrap items-center gap-4";
  VARIANTS.forEach((variant) => {
    variantRow.append(createButton({ label: variant, variant, icon: variant === "primary" ? "trophy" : undefined }));
  });

  const sizeRow = document.createElement("div");
  sizeRow.className = "flex flex-wrap items-center gap-4";
  SIZES.forEach((size) => {
    sizeRow.append(createButton({ label: `Size ${size}`, size }));
  });

  const stateRow = document.createElement("div");
  stateRow.className = "flex flex-wrap items-center gap-4";
  stateRow.append(
    createButton({ label: "Disabled", disabled: true }),
    createButton({ label: "With icon", icon: "arrow-right", iconPosition: "right" }),
  );

  wrapper.append(variantRow, sizeRow, stateRow);

  return createSection(
    "buttons",
    "Buttons",
    "Solid variants carry the hard offset shadow and lift on hover; outline and ghost stay flat for lower-emphasis actions.",
    wrapper,
  );
}
