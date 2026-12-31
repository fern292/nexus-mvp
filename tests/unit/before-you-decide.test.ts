import { expect, it } from "vitest";
import { COMPLAIN_AT, LOCKED_CASES } from "@/lib/account-locked";
import { caseTexts } from "@/lib/cases";
import { CHARITY_CHECKS, CHARITY_PAPERS, giveCoins, HAD_FOR } from "@/lib/charity";
import { compareCards, PAY_WITH } from "@/lib/crypto-card";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { MET_CASES, MET_PATTERN, MET_WARNING } from "@/lib/met-online";
import { BEFORE_MOVING, MOVING_CASES } from "@/lib/moving";
import { pt } from "@/lib/pt";

it("says whether to give coins or to sell them first", () => {
  expect(giveCoins(1000, 200, true, 15)).toEqual({ best: "coins", tax: 120 });
  expect(giveCoins(1000, 200, false, 15).best).toBe("wait");
  // A loss is worth something, but only to someone who sells.
  expect(giveCoins(1000, 1500, true, 15)).toEqual({ best: "sell", tax: 0 });
  expect(giveCoins(1000, 200, true, 0).best).toBe("same");
  expect(giveCoins(1000, 1000, false, 15).best).toBe("same");
});

const CARD = { spend: 500, fee: 0, back: 2, lost: 0, up: 0, tax: 0, normalBack: 1 };

it("compares a year with each card", () => {
  expect(compareCards(CARD)).toEqual({ crypto: 120, normal: 60, tax: 0, better: "crypto" });
  expect(compareCards({ ...CARD, fee: 10 })).toMatchObject({ crypto: 0, better: "normal" });
  expect(compareCards({ ...CARD, lost: 1 }).better).toBe("same");
});

it("counts the tax on the profit of the coins that are spent", () => {
  // Of coins that doubled, half of the $6,000 is profit.
  const found = compareCards({ ...CARD, up: 100, tax: 15 });
  expect(found.tax).toBeCloseTo(450);
  expect(found.crypto).toBeCloseTo(-330);
  expect(found.better).toBe("normal");
});

it("has the texts of these pages in every language", () => {
  const texts = [
    ...caseTexts([...MET_CASES, ...LOCKED_CASES, ...MOVING_CASES]),
    ...MET_PATTERN,
    MET_WARNING,
    ...BEFORE_MOVING,
    ...CHARITY_CHECKS,
    ...CHARITY_PAPERS,
    ...[...HAD_FOR, ...PAY_WITH].map((o) => o.text),
    ...COMPLAIN_AT.flatMap(({ where, text, label }) => [where, text, ...(label ? [label] : [])]),
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("names each case once, and only links to safe pages of others", () => {
  for (const list of [MET_CASES, LOCKED_CASES, MOVING_CASES]) {
    expect(new Set(list.map((c) => c.id)).size).toBe(list.length);
    for (const { sources } of list) {
      for (const { url } of sources ?? []) expect(url).toMatch(/^https:\/\//);
    }
  }
});
