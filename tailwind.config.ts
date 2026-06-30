import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        denim: {
          50: "#f4f7fb",
          100: "#e6edf6",
          200: "#c9d9ec",
          300: "#9cbade",
          400: "#6996cb",
          500: "#4778b5",
          600: "#345f97",
          700: "#2c4d7a",
          800: "#284166",
          900: "#243757",
          950: "#16223a",
        },
        denimwarm: {
          50: "#fbf7f2",
          100: "#f4ead9",
          200: "#e8d3b1",
          300: "#dab582",
          400: "#cc9a5b",
          500: "#bd8344",
          600: "#9f6938",
          700: "#7f5330",
          800: "#69452c",
          900: "#5a3b28",
        },
        cream: "#fdfbf7",
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Inter",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 8px 30px -8px rgba(40, 65, 102, 0.18)",
        softer: "0 4px 16px -4px rgba(40, 65, 102, 0.12)",
      },
      keyframes: {
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
      },
      animation: {
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
