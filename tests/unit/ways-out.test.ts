import { expect, it } from "vitest";
import { ATM_NOTICE, atmCost } from "@/lib/atm";
import { NETWORK_WAYS, WAITS_BACK } from "@/lib/change-network";
import { DROPPED_CASES, DROPPED_WARNING, HURRY } from "@/lib/coin-dropped";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { changePath, findOldCoin } from "@/lib/old-coins";
import { pt } from "@/lib/pt";
import { UNSTAKE_RULES, UNSTAKING } from "@/lib/unstake";

it("works out what a machine really keeps", () => {
  // $100 for coins worth $85.
  const cost = atmCost(100, 0.0017, 50_000);
  expect(cost).toMatchObject({ worth: 85, kept: 15, level: "extreme" });
  expect(cost.percent).toBeCloseTo(15);
  expect(atmCost(100, 0.00196, 50_000).level).toBe("fair");
  expect(atmCost(100, 0.00186, 50_000).level).toBe("high");
});

it("doubts numbers that are too good, but not a price that just moved", () => {
  expect(atmCost(100, 0.5, 50_000)).toMatchObject({ level: "wrong", kept: 0 });
  expect(atmCost(100, 0.00201, 50_000)).toMatchObject({ level: "fair", kept: 0 });
});

it("knows the old coins, however their address is written", () => {
  const enj = findOldCoin("0xF629cBd94d3791C9250152BD8dfBDF380E2a3B9c");
  expect(enj?.id).toBe("enj");
  expect(changePath(enj!)).toBe("/market/new-names#enj");
  expect(findOldCoin("native")).toBeNull();
  expect(findOldCoin("0xdac17f958d2ee523a2206206994597c13d831ec7")).toBeNull();
});

it("has the texts of these lists in every language", () => {
  const cases = [...NETWORK_WAYS, ...DROPPED_CASES];
  const texts = [
    ...cases.flatMap((c) => [c.text, c.answer, ...c.steps]),
    ...cases.flatMap((c) => (c.link ? [c.link.label] : [])),
    ...Object.values(HURRY),
    DROPPED_WARNING,
    ...UNSTAKING.flatMap((u) => [u.wait, u.text]),
    ...UNSTAKE_RULES,
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("only links to safe pages of others", () => {
  const urls = [ATM_NOTICE, ...WAITS_BACK.map((w) => w.url), ...UNSTAKING.map((u) => u.source)];
  for (const url of urls) expect(url).toMatch(/^https:\/\//);
});
