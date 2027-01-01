import { expect, it } from "vitest";
import {
  BORROWED_NOTES,
  BORROWED_SAFER,
  isReserve,
  isTimes,
  WAYS,
  wayToZero,
  workOutTrade,
} from "@/lib/borrowed-trading";
import { BUY_CASES, BUY_TAXES, isGain, sellFor } from "@/lib/buy-with-crypto";
import { caseTexts } from "@/lib/cases";
import { es } from "@/lib/es";
import { FAMILY_CASES, SAY_IT } from "@/lib/family-scam";
import { fr } from "@/lib/fr";
import { ORDER_CASES, ORDER_MISTAKES } from "@/lib/order-types";
import { pt } from "@/lib/pt";
import { BAD_SIGNS, GOOD_SIGNS, judgeExchange, REGISTERS, TRUST_NOTES } from "@/lib/trust-exchange";

it("works out how far the price can go the wrong way", () => {
  // Without a reserve, ten times the money is gone after a tenth.
  expect(wayToZero({ times: 10, isUp: true, reserve: 0 })).toBeCloseTo(10);
  expect(wayToZero({ times: 10, isUp: false, reserve: 0 })).toBeCloseTo(10);
  // 1 - 0.9 / 0.99 and 1.1 / 1.01 - 1
  expect(wayToZero({ times: 10, isUp: true, reserve: 1 })).toBeCloseTo(9.0909);
  expect(wayToZero({ times: 10, isUp: false, reserve: 1 })).toBeCloseTo(8.9109);
  // The exchange wants more left than there is.
  expect(wayToZero({ times: 100, isUp: true, reserve: 2 })).toBe(0);
  const trade = workOutTrade({ own: 1000, times: 10, isUp: true, reserve: 1 });
  expect(trade).toMatchObject({ size: 10000, perPercent: 100 });
  expect([1, 1.5, 200, 201, Number.NaN].map(isTimes)).toEqual([false, true, true, false, false]);
  expect([-1, 0, 25, 26].map(isReserve)).toEqual([false, true, true, false]);
});

it("says how much to sell so that enough is left after tax", () => {
  // Coins that doubled: half of what is sold is a gain.
  const { sell, tax } = sellFor({ need: 50000, gain: 100, rate: 15 });
  expect(sell).toBeCloseTo(54054.05);
  expect(tax).toBeCloseTo((sell / 2) * 0.15);
  expect(sellFor({ need: 50000, gain: 0, rate: 15 })).toEqual({ sell: 50000, tax: 0 });
  expect([-1, 0, 5000].map(isGain)).toEqual([false, true, true]);
});

it("only trusts an exchange once everything was checked", () => {
  const good = GOOD_SIGNS.map(({ id }) => id);
  expect(judgeExchange(new Set()).trust).toBe("none");
  expect(judgeExchange(new Set(good.slice(1)))).toMatchObject({
    trust: "careful",
    missing: [GOOD_SIGNS[0]],
  });
  expect(judgeExchange(new Set(good)).trust).toBe("good");
  // One bad sign outweighs all good ones.
  expect(judgeExchange(new Set([...good, "pay"])).trust).toBe("stop");
});

it("has the texts of these pages in every language", () => {
  const texts = [
    ...[FAMILY_CASES, ORDER_CASES, BUY_CASES].flatMap(caseTexts),
    ...[...BAD_SIGNS, ...GOOD_SIGNS].flatMap(({ text, why }) => [text, why]),
    ...[...REGISTERS, ...WAYS].map(({ text }) => text),
    ...[...TRUST_NOTES, ...ORDER_MISTAKES, ...BUY_TAXES, ...BORROWED_NOTES, ...BORROWED_SAFER],
    ...[...SAY_IT.better, ...SAY_IT.worse],
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("names each case and sign once", () => {
  for (const list of [FAMILY_CASES, ORDER_CASES, BUY_CASES, [...BAD_SIGNS, ...GOOD_SIGNS]]) {
    expect(new Set(list.map(({ id }) => id)).size).toBe(list.length);
  }
});
