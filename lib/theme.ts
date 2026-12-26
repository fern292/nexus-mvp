// Every color Nexus uses, in one place. Change them here and the pages, charts and token marks all
// follow; only app/icon.svg has its own copy. tests/unit/colors.test.ts keeps text readable.

/** What things stand on, from the edge of the window up to what is pressed or picked. */
export const grounds = {
  rail: "#050a1a",
  ground: "#080f24",
  panel: "#0e1b3a",
  raised: "#192a55",
};

/** Text, and lines in charts. */
export const inks = {
  ink: "#f1f5ff",
  soft: "#c3cfea",
  mute: "#9aabd1",
  accent: "#66b3ff",
  warn: "#f5cf86",
  gain: "#6fe0ae",
  loss: "#ff9ca4",
};

export const theme = {
  ...grounds,
  ...inks,
  "on-accent": "#04132e",
  "on-loss": "#3d0a10",
  /** Rules between things, and the outline of things that can be pressed or typed in. */
  line: "#1f3160",
  edge: "#657cb3",
  /** The light behind the top of a page, at its brightest. */
  glow: "#12367c",
};

/** Token marks: a ground and a figure each. */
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

/** Parts of a total. Each also has its name and share in words. */
export const sliceColors = ["#66b3ff", "#a48bff", "#5fd6c4", "#f3c27a", "#f09ac4", "#9aabd1"];
