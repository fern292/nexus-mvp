import { expect, it } from "vitest";
import { caseTexts } from "@/lib/cases";
import { es } from "@/lib/es";
import { BANKRUPT_CASES, BANKRUPT_SHARE, CAME_BACK } from "@/lib/exchange-bankrupt";
import { fr } from "@/lib/fr";
import { GIVE_COUNTRIES, GIVE_NOTES, WAYS_TO_GIVE } from "@/lib/give-family";
import { pt } from "@/lib/pt";
import { MESSAGE_CASES, MESSAGE_HABITS, NEVER_ASKED } from "@/lib/real-message";
import {
  isFee,
  isFixed,
  SHOP_RULES,
  SHOP_SERVICES,
  SHOP_SWINGS,
  shopFees,
} from "@/lib/take-crypto";
import { LETTER_CASES, LETTER_HELP, LETTER_PAPERS } from "@/lib/tax-letter";

const SHOP = { sales: 1000, average: 40, card: 2.9, fixed: 0.3, crypto: 1.5 };

it("compares the fees of cards with those of crypto", () => {
  // 25 customers, each with the fixed part: $29 and $7.50.
  const fees = shopFees(SHOP);
  expect(fees.byCard).toBeCloseTo(36.5);
  expect(fees.inCrypto).toBeCloseTo(15);
  expect(fees.saved).toBeCloseTo(21.5);
  expect(fees.fall).toBeCloseTo(2.15);
  // A dearer service saves nothing, so no fall is left either.
  const dear = shopFees({ ...SHOP, crypto: 5 });
  expect(dear.saved).toBeCloseTo(-13.5);
  expect(dear.fall).toBe(0);
});

it("only takes fees that can be", () => {
  expect([-1, 0, 20, 21, Number.NaN].map(isFee)).toEqual([false, true, true, false, false]);
  expect([-1, 0, 100, 101, Number.NaN].map(isFixed)).toEqual([false, true, true, false, false]);
});

const LISTS = [MESSAGE_CASES, LETTER_CASES, BANKRUPT_CASES, WAYS_TO_GIVE, GIVE_COUNTRIES];

it("has the texts of these pages in every language", () => {
  const texts = [
    ...LISTS.flatMap(caseTexts),
    ...[...NEVER_ASKED, ...MESSAGE_HABITS, ...LETTER_PAPERS, ...LETTER_HELP],
    ...[...BANKRUPT_SHARE, ...GIVE_NOTES, ...SHOP_RULES, ...SHOP_SWINGS],
    ...[...CAME_BACK, ...SHOP_SERVICES].map(({ text }) => text),
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("names each case once, and only links to safe addresses", () => {
  for (const list of LISTS) {
    expect(new Set(list.map(({ id }) => id)).size).toBe(list.length);
    for (const { sources = [] } of list) {
      expect(sources.every(({ url }) => url.startsWith("https://"))).toBe(true);
    }
  }
});
