export const TEXT_SIZES = ["normal", "large", "largest"] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

/** A cookie and not the browser's storage, so that the server already sends the right size. */
export const TEXT_SIZE_COOKIE = "nexus-text";

export const readTextSize = (value: string | undefined): TextSize =>
  TEXT_SIZES.find((size) => size === value) ?? "normal";
