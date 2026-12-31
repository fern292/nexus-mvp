import { expect, it } from "vitest";
import { caseTexts } from "@/lib/cases";
import { DIVORCE_CASES, DIVORCE_LIST } from "@/lib/divorce";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { INSURED_CASES, INSURED_WORDS } from "@/lib/insured";
import { INVOICE, isFall, PAID_TIPS, payLeft } from "@/lib/paid-in-crypto";
import { pt } from "@/lib/pt";
import { comparePlans, isYears, RETIREMENT_RULES, RETIREMENT_TIPS } from "@/lib/retirement";
import { DOORS, doorTexts, nextDoor } from "@/lib/secure-accounts";

it("shows what is left of pay in coins after tax", () => {
  expect(payLeft(1000, 30, 0)).toEqual({ tax: 300, aside: 700, kept: 700 });
  expect(payLeft(1000, 30, 50)).toEqual({ tax: 300, aside: 350, kept: 200 });
  // After a fall by 80%, the coins no longer pay the tax.
  expect(payLeft(1000, 30, 80).kept).toBeCloseTo(-100);
  expect([-1, 0, 100, 101].map(isFall)).toEqual([false, true, true, false]);
});

const PLAN = { amount: 1000, years: 1, growth: 100, tax: 15, fund: 0, trade: 0 };

it("compares coins of one's own with a retirement account", () => {
  // They double. Outside, the gain of $1,000 is taxed.
  expect(comparePlans(PLAN)).toEqual({ own: 1850, fund: 2000, coins: 2000 });
  expect(comparePlans({ ...PLAN, fund: 1 }).fund).toBeCloseTo(1980);
  // The fee is taken when buying and when selling.
  expect(comparePlans({ ...PLAN, trade: 10 }).coins).toBeCloseTo(1620);
  // Without a gain, there is no tax.
  expect(comparePlans({ ...PLAN, growth: -50 }).own).toBe(500);
  expect([0, 1, 60, 61, Number.NaN].map(isYears)).toEqual([false, true, true, false, false]);
});

it("begins with the first account that isn't secure", () => {
  expect(nextDoor({})).toEqual({ open: undefined, strong: 0, isDone: false });
  expect(nextDoor({ exchange: "weak" }).open?.id).toBe("exchange");
  expect(nextDoor({ exchange: "weak", email: "text" }).open?.id).toBe("email");
  const all = { email: "strong", phone: "locked", passwords: "own", exchange: "none" };
  expect(nextDoor(all)).toEqual({ open: undefined, strong: DOORS.length, isDone: true });
});

it("has the texts of these pages in every language", () => {
  const texts = [
    ...caseTexts([...DIVORCE_CASES, ...INSURED_CASES]),
    ...[...DIVORCE_LIST, ...INSURED_WORDS, ...INVOICE, ...PAID_TIPS],
    ...[...RETIREMENT_RULES, ...RETIREMENT_TIPS, ...doorTexts],
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("names each case once", () => {
  for (const list of [DIVORCE_CASES, INSURED_CASES, DOORS]) {
    expect(new Set(list.map((c) => c.id)).size).toBe(list.length);
  }
});
