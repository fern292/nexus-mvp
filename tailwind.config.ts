import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";
import { classColors, looks, paint, variablesOf } from "./lib/theme";

const dark = { ...variablesOf(looks.dark), "color-scheme": "dark" };
const light = { ...variablesOf(looks.light), "color-scheme": "light" };

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: classColors,
      backgroundImage: {
        sheen: "linear-gradient(180deg, rgb(150 185 255 / 0.07), transparent 9rem)",
        aura: `radial-gradient(62rem 40rem at 50% 3rem, ${paint.glow}, transparent 75%)`,
        "aura-soft": `radial-gradient(60rem 26rem at 60% -12rem, ${paint.glow}, transparent 75%)`,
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
  plugins: [
    plugin(({ addBase }) =>
      addBase({
        ":root": dark,
        ':root[data-look="light"]': light,
        "@media (prefers-color-scheme: light)": { ':root[data-look="device"]': light },
      })
    ),
  ],
};
export default config;
