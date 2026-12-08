import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", md: "1.5rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        primary: {
          50: "#EFF6FF",
          100: "#DBEAFE",
          200: "#BFDBFE",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
        },
        ink: {
          600: "#475569",
          700: "#334155",
          900: "#0F172A",
        },
        surface: {
          0: "#FFFFFF",
          50: "#F8FAFC",
        },
        border: {
          200: "#E2E8F0",
        },
        success: { 50: "#F0FDF4", 600: "#16A34A" },
        warning: { 50: "#FFFBEB", 600: "#D97706" },
        danger: { 50: "#FEF2F2", 600: "#DC2626" },
        info: { 50: "#EFF6FF", 600: "#2563EB" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.08)",
      },
      transitionDuration: {
        150: "150ms",
      },
    },
  },
  plugins: [],
} satisfies Config;
