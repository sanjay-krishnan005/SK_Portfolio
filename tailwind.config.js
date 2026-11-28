/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Instrument Sans"', '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        sans: ['"Plus Jakarta Sans"', '"Instrument Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: "var(--sc-canvas)",
        surface: "var(--sc-surface)",
        "surface-strong": "var(--surface-strong)",
        ink: "var(--sc-ink)",
        "ink-soft": "var(--sc-ink-soft)",
        line: "var(--line)",
        accent: "var(--sc-accent)",
        "accent-ink": "var(--sc-accent-ink)",
        // Preserved semantic aliases for backward compatibility
        "dark-orange": "#f5f4f0",
        golden: "#f5f4f0",
        "golden-light": "#ffffff",
        "golden-dark": "#bdbcb6",
        "light-black": "#171716",
        charcoal: "#232321",
        darkblue: "#171716",
        "surface-dark": "#232321",
      },
    },
  },
  plugins: [],
};
