/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./design.html", "./src/**/*.{ts,html}"],
  theme: {
    extend: {
      // Design tokens live as CSS custom properties in src/styles/tokens.css.
      // Map them here so the whole app pulls colors/fonts from one source of
      // truth instead of hardcoded values. Spacing, radius, and font-size
      // deliberately use Tailwind's own default scale — see /design.
      colors: {
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        ink: "var(--color-ink)",
        muted: "var(--color-muted)",
        primary: {
          DEFAULT: "var(--color-primary)",
          foreground: "var(--color-primary-foreground)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          foreground: "var(--color-accent-foreground)",
        },
        danger: {
          DEFAULT: "var(--color-danger)",
          foreground: "var(--color-danger-foreground)",
        },
      },
      fontFamily: {
        sans: "var(--font-sans)",
      },
      // Hard, offset, blur-free shadows are the system's signature elevation
      // style — Tailwind's default shadow scale is soft/blurred and doesn't
      // fit neo-brutalism, so this is the one deliberate new token family.
      boxShadow: {
        "brutal-sm": "3px 3px 0 0 var(--color-ink)",
        brutal: "4px 4px 0 0 var(--color-ink)",
        "brutal-lg": "6px 6px 0 0 var(--color-ink)",
      },
    },
  },
  plugins: [],
};
