import type { Config } from "tailwindcss";
import { theme } from "./lib/theme";

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: theme,
      backgroundImage: {
        sheen: "linear-gradient(180deg, rgb(150 185 255 / 0.07), transparent 9rem)",
        aura: `radial-gradient(62rem 40rem at 50% 3rem, ${theme.glow}, transparent 75%)`,
        "aura-soft": `radial-gradient(60rem 26rem at 60% -12rem, ${theme.glow}, transparent 75%)`,
      },
      keyframes: {
        "coin-drop": {
          "0%": { transform: "translateY(-70px)", opacity: "0" },
          "55%": { transform: "translateY(0)", opacity: "1" },
          "75%": { transform: "translateY(-7px)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      animation: { "coin-drop": "coin-drop 520ms ease-in both" },
      fontFamily: {
        sans: ["var(--font-plex)", "var(--font-plex-ext)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
