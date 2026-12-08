/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: "rgb(var(--base-rgb) / <alpha-value>)",
        panel: "rgb(var(--panel-rgb) / <alpha-value>)",
        raised: "rgb(var(--raised-rgb) / <alpha-value>)",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        muted: "rgb(var(--muted-rgb) / <alpha-value>)",
        polymer: "rgb(var(--polymer-rgb) / <alpha-value>)",
        gold: "rgb(var(--gold-rgb) / <alpha-value>)",
        plasma: "rgb(var(--plasma-rgb) / <alpha-value>)",
      },
      fontFamily: {
        sans: ['"Onest Variable"', "system-ui", "sans-serif"],
        display: ['"Russo One"', "Impact", "sans-serif"],
        mono: ['"Share Tech Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        polymer: "0 0 40px -12px rgb(var(--polymer-rgb) / 0.55)",
      },
    },
  },
  plugins: [],
};
