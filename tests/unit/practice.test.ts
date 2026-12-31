import { expect, it } from "vitest";
import {
  addTrade,
  BITCOIN,
  type Practice,
  type PracticeTrade,
  readPractice,
  START_USD,
  workOutPractice,
} from "@/lib/practice";

const trade = (
  kind: PracticeTrade["kind"],
  contract: string,
  amount: number,
  price: number
): PracticeTrade => ({
  kind,
  contract,
  id: null,
  symbol: contract,
  name: contract,
  amount,
  price,
  at: 5,
});
const practice = (...trades: PracticeTrade[]): Practice => ({
  startedAt: 5,
  bitcoin: 50_000,
  trades,
});
const prices: Record<string, number> = { [BITCOIN]: 60_000, A: 20, B: 1 };
const priceOf = (contract: string) => prices[contract] ?? null;

it("starts with all the money and no coins", () => {
  expect(workOutPractice(practice(), priceOf)).toEqual({
    cash: START_USD,
    coins: [],
    totalUsd: START_USD,
    bitcoinUsd: 12_000,
  });
});

it("follows the money through purchases and sales", () => {
  const { cash, coins, totalUsd } = workOutPractice(
    practice(trade("BUY", "A", 100, 10), trade("BUY", "B", 3000, 2), trade("SELL", "A", 50, 30)),
    priceOf
  );
  expect(cash).toBe(START_USD - 1000 - 6000 + 1500);
  expect(coins).toMatchObject([
    { contract: "B", amount: 3000, costUsd: 6000, valueUsd: 3000 },
    { contract: "A", amount: 50, costUsd: 500, valueUsd: 1000 },
  ]);
  expect(totalUsd).toBe(cash + 4000);
});

it("never sells more than there is, and forgets what is sold out", () => {
  const { cash, coins } = workOutPractice(
    practice(trade("BUY", "A", 100, 10), trade("SELL", "A", 500, 10)),
    priceOf
  );
  expect(cash).toBe(START_USD);
  expect(coins).toEqual([]);
});

it("keeps the last price of a coin nobody prices any longer", () => {
  const { coins } = workOutPractice(practice(trade("BUY", "GONE", 10, 7)), priceOf);
  expect(coins).toMatchObject([{ price: 7, isOldPrice: true, valueUsd: 70 }]);
});

it("remembers when it began, and what Bitcoin cost then", () => {
  const first = addTrade(null, trade("BUY", "A", 1, 2), 50_000, 100);
  const second = addTrade(first, trade("SELL", "A", 1, 3), 70_000, 200);
  expect(second).toMatchObject({ startedAt: 100, bitcoin: 50_000 });
  expect(second.trades.map((t) => t.at)).toEqual([100, 200]);
});

it("reads back what it kept, and nothing that was tampered with", () => {
  const own = practice(trade("BUY", "A", 1, 2));
  expect(readPractice(JSON.stringify(own))).toEqual(own);
  const wrong = [{ ...own.trades[0], amount: -1 }, { ...own.trades[0], kind: "GIFT" }, null];
  for (const bad of wrong) {
    expect(readPractice(JSON.stringify({ ...own, trades: [bad] }))).toBeNull();
  }
  for (const text of [null, "", "null", "{}", "[]"]) expect(readPractice(text)).toBeNull();
});
