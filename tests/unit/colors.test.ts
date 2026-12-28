import { describe, expect, it } from "vitest";
import { looks, tokenTints } from "@/lib/theme";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe.each(Object.entries(looks))("%s colors", (_, { grounds, inks, others, slices }) => {
  // 4.5 is what WCAG asks of normal text.
  it("keeps every text color readable on every ground", () => {
    for (const [ground, dark] of Object.entries({ ...grounds, glow: others.glow })) {
      for (const [ink, light] of Object.entries(inks)) {
        expect(contrast(light, dark), `${ink} on ${ground}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps what is written on a button, or drawn in a token mark, readable", () => {
    const pairs = [
      [others["on-accent"], inks.accent],
      [others["on-accent"], inks.ink],
      [others["on-accent"], inks.soft],
      [others["on-loss"], inks.loss],
      [others["on-loss"], others["loss-strong"]],
      ...tokenTints,
    ];
    for (const [a, b] of pairs) expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5);
  });

  it("shows the outline of a button or a field", () => {
    for (const ground of [grounds.rail, grounds.ground, grounds.panel, grounds.raised]) {
      expect(contrast(others.edge, ground)).toBeGreaterThanOrEqual(3);
    }
  });

  it("tells the bars of a total from what they lie on", () => {
    for (const slice of slices) {
      expect(contrast(slice, grounds.raised), slice).toBeGreaterThanOrEqual(3);
    }
  });
});
