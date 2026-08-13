export type ClassValue = string | false | null | undefined;

/**
 * Joins conditional class names into one string, dropping falsy values.
 * Every component in the design system builds its `className` through this
 * so class composition stays consistent instead of ad-hoc string concat.
 */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
