import type { Config } from "tailwindcss";

// Design tokens are intentionally theme-agnostic CSS variables (--eh-*),
// each theme (src/themes/<name>/tokens.css) supplies its own values.
// This keeps `themes/*` purely presentational and lets Tailwind utility
// classes like `bg-surface` or `text-accent` resolve differently per theme
// without any `if (theme === ...)` branching in components.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: "var(--eh-base)",
        surface: "var(--eh-surface)",
        surfaceMuted: "var(--eh-surface-muted)",
        ink: "var(--eh-ink)",
        inkMuted: "var(--eh-ink-muted)",
        accent: "var(--eh-accent)",
        accentContrast: "var(--eh-accent-contrast)",
        border: "var(--eh-border)",
      },
      fontFamily: {
        display: "var(--eh-font-display)",
        body: "var(--eh-font-body)",
      },
      borderRadius: {
        theme: "var(--eh-radius)",
      },
      boxShadow: {
        theme: "var(--eh-shadow)",
      },
    },
  },
  plugins: [],
};

export default config;
