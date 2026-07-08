/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        paper: "#F9FAFB",
        accent: {
          DEFAULT: "#D97706",
          soft: "#FEF3C7",
          dark: "#B45309",
        },
        teal: {
          DEFAULT: "#0F766E",
          soft: "#CCFBF1",
        },
        danger: "#DC2626",
      },
      fontFamily: {
        display: ["Sora", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(16, 24, 40, 0.06), 0 1px 3px 0 rgba(16, 24, 40, 0.08)",
      },
    },
  },
  plugins: [],
};
