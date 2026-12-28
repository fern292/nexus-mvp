// Every color Folioheron uses, in one place. Change them here and the pages, charts and token marks all
// follow; only app/icon.svg and public/offline.html have their own copy.
// tests/unit/colors.test.ts keeps text readable.

/** What things stand on, from the edge of the window up to what is pressed or picked. */
type Ground = "rail" | "ground" | "panel" | "raised";
/** Text, and lines in charts. */
type Ink = "ink" | "soft" | "mute" | "accent" | "warn" | "gain" | "loss";

export interface Look {
  grounds: Record<Ground, string>;
  inks: Record<Ink, string>;
  others: {
    "on-accent": string;
    "on-loss": string;
    /** A red button under the mouse. */
    "loss-strong": string;
    /** Rules between things, and the outline of things that can be pressed or typed in. */
    line: string;
    edge: string;
    /** The light behind the top of a page, at its brightest. */
    glow: string;
  };
  /** Parts of a total. Each also has its name and share in words. */
  slices: string[];
}

const dark: Look = {
  grounds: { rail: "#050a1a", ground: "#080f24", panel: "#0e1b3a", raised: "#192a55" },
  inks: {
    ink: "#f1f5ff",
    soft: "#c3cfea",
    mute: "#9aabd1",
    accent: "#66b3ff",
    warn: "#f5cf86",
    gain: "#6fe0ae",
    loss: "#ff9ca4",
  },
  others: {
    "on-accent": "#04132e",
    "on-loss": "#3d0a10",
    "loss-strong": "#ffb5bb",
    line: "#1f3160",
    edge: "#657cb3",
    glow: "#12367c",
  },
  slices: ["#66b3ff", "#a48bff", "#5fd6c4", "#f3c27a", "#f09ac4", "#9aabd1"],
};

const light: Look = {
  grounds: { rail: "#f8faff", ground: "#edf2fb", panel: "#ffffff", raised: "#dfe8f9" },
  inks: {
    ink: "#0b1736",
    soft: "#33425f",
    mute: "#4c5b7d",
    accent: "#0a55b5",
    warn: "#734b00",
    gain: "#0a623d",
    loss: "#aa1d2c",
  },
  others: {
    "on-accent": "#ffffff",
    "on-loss": "#ffffff",
    "loss-strong": "#8c1422",
    line: "#d3ddf0",
    edge: "#65779f",
    glow: "#cadcff",
  },
  slices: ["#1f6fd6", "#7352d9", "#0c8a78", "#b06a00", "#c23f83", "#5b6b90"],
};

export const looks = { dark, light };

type Name = Ground | Ink | keyof Look["others"];
const flat = ({ grounds, inks, others }: Look): Record<Name, string> => ({
  ...grounds,
  ...inks,
  ...others,
});
const NAMES = Object.keys(flat(dark)) as Name[];

/** "#66b3ff" as "102 179 255", which can be made see-through where it is used. */
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

/** The variables a look sets, for the style sheet. */
export const variablesOf = (look: Look): Record<string, string> => ({
  ...Object.fromEntries(Object.entries(flat(look)).map(([k, v]) => [`--c-${k}`, channels(v)])),
  ...Object.fromEntries(look.slices.map((color, i) => [`--slice-${i}`, color])),
});

/** For Tailwind's classes, such as bg-panel and ring-edge/60. */
export const classColors = Object.fromEntries(
  NAMES.map((name) => [name, `rgb(var(--c-${name}) / <alpha-value>)`])
);

/** For what is drawn, such as charts. It changes together with the look. */
export const paint = Object.fromEntries(
  NAMES.map((name) => [name, `rgb(var(--c-${name}))`])
) as Record<Name, string>;
export const slicePaints = dark.slices.map((_, i) => `var(--slice-${i})`);

/** Token marks: a ground and a figure each. They bring their own ground, so they never change. */
export const tokenTints = [
  ["#c9d8ff", "#13204a"],
  ["#ffc57a", "#3f2503"],
  ["#6da8ff", "#061a3d"],
  ["#b9a0ff", "#1f0f47"],
  ["#ff9f7a", "#401405"],
  ["#7fd8c4", "#04302a"],
  ["#e2a9ff", "#33104a"],
  ["#ffa9cf", "#45102c"],
  ["#a9b8d6", "#182440"],
];
