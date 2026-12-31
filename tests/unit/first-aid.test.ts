import { expect, it } from "vitest";
import { caseTexts } from "@/lib/cases";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { INHERITED_CASES, INHERITED_TAXES, INHERITED_WARNING } from "@/lib/inherited";
import { LOST_CASES, LOST_WARNING } from "@/lib/lost-device";
import { pt } from "@/lib/pt";
import { compareAbroad } from "@/lib/send-abroad";
import { STUCK_CASES, STUCK_WARNING } from "@/lib/stuck-payment";
import { EVERY, FAILED_OFFERS, isOffer, USUAL_RATES, yearlyOffer } from "@/lib/too-good";

it("turns a promise into a rate a year, with interest on the interest", () => {
  expect(yearlyOffer(1, "day").yearly).toBeCloseTo(3678.3, 1);
  expect(yearlyOffer(2, "month").yearly).toBeCloseTo(26.8, 1);
  expect(yearlyOffer(1, "week").yearly).toBeCloseTo(67.8, 1);
  expect(yearlyOffer(4, "year")).toMatchObject({ level: "usual" });
  expect(yearlyOffer(4, "year").yearly).toBeCloseTo(4);
  expect(yearlyOffer(1, "month").level).toBe("high");
  expect(yearlyOffer(2, "month").level).toBe("extreme");
});

it("takes only a promise that is one", () => {
  expect([0, -1, NaN, 1001].map(isOffer)).toEqual([false, false, false, false]);
  expect(isOffer(0.5)).toBe(true);
  // Even the largest gives a number.
  expect(yearlyOffer(1000, "day").level).toBe("extreme");
  expect(yearlyOffer(1000, "day").yearly).toBeGreaterThan(1e6);
});

it("compares what arrives by crypto and by a regular transfer", () => {
  // $200 is 4,000 pesos, of which 3,700 arrive. Crypto loses 1% twice.
  const quoted = compareAbroad(200, 20, 3700, 1, 1);
  expect(quoted.better).toBe("crypto");
  expect(quoted.regularCost).toBeCloseTo(7.5);
  expect(quoted.crypto).toBeCloseTo(3920.4);
  expect(compareAbroad(200, 20, 3960, 1, 1).better).toBe("regular");
  expect(compareAbroad(200, 20, 3925, 1, 1).better).toBe("same");
});

it("goes by the average without a quote, and doubts one that is too good", () => {
  expect(compareAbroad(200, 20, null, 1, 1).regular).toBeCloseTo(3745.6);
  // The rate moved a little since, or it is a mistake.
  expect(compareAbroad(200, 20, 4040, 1, 1).better).toBe("regular");
  expect(compareAbroad(200, 20, 40_000, 1, 1).better).toBe("wrong");
});

const CASES = [...LOST_CASES, ...STUCK_CASES, ...INHERITED_CASES];

it("has the texts of these pages in every language", () => {
  const texts = [
    ...caseTexts(CASES),
    LOST_WARNING,
    STUCK_WARNING,
    INHERITED_WARNING,
    ...INHERITED_TAXES,
    ...EVERY.map((e) => e.text),
    ...USUAL_RATES.map((r) => r.text),
    ...FAILED_OFFERS.map((o) => o.text),
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("names each case once, and only links to safe pages of others", () => {
  for (const list of [LOST_CASES, STUCK_CASES, INHERITED_CASES]) {
    expect(new Set(list.map((c) => c.id)).size).toBe(list.length);
  }
  for (const { sources } of CASES) {
    for (const { url } of sources ?? []) expect(url).toMatch(/^https:\/\//);
  }
});
