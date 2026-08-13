import { cx, type ClassValue } from "./cx";

type VariantMap = Record<string, Record<string, string>>;

interface VariantConfig<V extends VariantMap> {
  base: string;
  variants: V;
  defaultVariants: { [K in keyof V]: keyof V[K] };
}

export type VariantProps<V extends VariantMap> = {
  [K in keyof V]?: keyof V[K];
} & { className?: ClassValue };

/**
 * Zero-dependency stand-in for a `class-variance-authority`-style variant
 * builder, so every UI component declares its variants once and composes
 * them the same way — no duplicated utility strings scattered across files.
 *
 * Each variant axis here must own a disjoint set of CSS properties (e.g.
 * "variant" owns color/border/shadow, "size" owns height/padding/text-size).
 * Tailwind resolves conflicting utilities by generated-CSS order, not class
 * order in the attribute — composing two axes that both set `bg-*` is not
 * reliably overridable, so keep each axis self-contained.
 */
export function createVariants<V extends VariantMap>(config: VariantConfig<V>) {
  // Cast once to plain Records so lookups below use ordinary string indexing
  // instead of generic keyof-V indexing, which TS can't always prove is safe.
  const variants = config.variants as Record<string, Record<string, string>>;
  const defaults = config.defaultVariants as Record<string, string>;

  return (props?: VariantProps<V>): string => {
    const selected = props as Record<string, string> | undefined;
    const classes: ClassValue[] = [config.base];

    for (const key of Object.keys(variants)) {
      const chosen = selected?.[key] ?? defaults[key] ?? "";
      classes.push(variants[key]?.[chosen]);
    }

    classes.push(props?.className);
    return cx(...classes);
  };
}
