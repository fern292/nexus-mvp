import { expect, it } from "vitest";
import { GUIDES, guidesIn } from "@/lib/guides";
import { TAX_GUIDES, taxGuideOf, taxOfficeOf } from "@/lib/guides/tax-guides";
import type { Language } from "@/lib/language";

it.each<Language>(["en", "es", "pt", "fr"])("has every guide in full, in %s", (language) => {
  for (const id of GUIDES) {
    const guide = guidesIn(language)[id];
    const parts = guidesIn("en")[id].parts;
    // Nothing was left out in a translation, and nothing left in English.
    expect(guide.parts.map((p) => p.length)).toEqual(parts.map((p) => p.length));
    if (language !== "en") {
      expect(guide.short).not.toBe(guidesIn("en")[id].short);
      guide.parts.forEach((part, i) =>
        part.forEach((text, n) => expect(text).not.toBe(parts[i][n]))
      );
    }
    // Search engines cut off what is longer than about two lines.
    expect(guide.short.length, id).toBeLessThan(200);
  }
});

it("has a guide for each country of the tax report, with its own tax office", () => {
  expect(new Set(TAX_GUIDES).size).toBe(9);
  expect(taxGuideOf("brazil")).toBe("crypto-taxes-in-brazil");
  for (const id of TAX_GUIDES) expect(taxOfficeOf(id)).toMatch(/^https:/);
  expect(taxOfficeOf("what-is-staking")).toBeNull();
});
