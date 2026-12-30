import { describe, expect, it } from "vitest";
import { countBrazil } from "@/lib/brazil";
import { addToYear, countFrance, frenchSaleDays, matchFrance, sellFrench } from "@/lib/france";
import { countIberia, splitByAge } from "@/lib/lot-rules";
import type { Purchase } from "@/lib/position";
import { findSwaps, stepByStep } from "@/lib/swaps";
import { isLongTerm, matchAverage, matchPortugal, matchSales } from "@/lib/tax-report";
import { sellPart, toSellable } from "@/lib/what-if";

let next = 0;
const trade = (
  kind: "BUY" | "SELL",
  boughtOn: string,
  amount: number,
  paidUsd: number,
  more: Partial<Purchase> = {}
): Purchase => ({ id: String(next++), kind, boughtOn, amount, paidUsd, ...more });
const buy = (day: string, amount: number, paid: number, more?: Partial<Purchase>) =>
  trade("BUY", day, amount, paid, more);
const sell = (day: string, amount: number, paid: number, more?: Partial<Purchase>) =>
  trade("SELL", day, amount, paid, more);
const coin = (contract: string, ...trades: Purchase[]) => ({ coin: { contract }, trades });
const names = (coins: Parameters<typeof findSwaps>[0]) =>
  findSwaps(coins).map(({ from, to }) => `${from.coin.contract} ${to.coin.contract}`);

describe("swaps", () => {
  it("are a sale and a purchase of the same value on one day", () => {
    const day = "2026-03-01";
    expect(names([coin("ETH", sell(day, 1, 1000)), coin("BTC", buy(day, 0.1, 995))])).toEqual([
      "ETH BTC",
    ]);
    expect(names([coin("ETH", sell(day, 1, 1000)), coin("BTC", buy(day, 0.1, 980))])).toEqual([]);
    expect(
      names([coin("ETH", sell(day, 1, 1000)), coin("BTC", buy("2026-03-02", 0.1, 1000))])
    ).toEqual([]);
    // Selling and buying back the same coin isn't one, and neither is a reward.
    expect(names([coin("ETH", sell(day, 1, 1000), buy(day, 1, 1000))])).toEqual([]);
    expect(
      names([coin("ETH", sell(day, 1, 9)), coin("BTC", buy(day, 1, 9, { isReward: true }))])
    ).toEqual([]);
  });

  it("takes the closest pair, in the same place, and each trade once", () => {
    const day = "2026-03-01";
    const coins = [
      coin("ETH", sell(day, 1, 1000)),
      coin("SOL", buy(day, 5, 1004)),
      coin("BTC", buy(day, 0.1, 1000)),
    ];
    expect(names(coins)).toEqual(["ETH BTC"]);
    expect(
      names([
        coin("ETH", sell(day, 1, 1000, { place: "Kraken" })),
        coin("BTC", buy(day, 0.1, 1000, { place: "Binance" })),
        coin("SOL", buy(day, 5, 1004, { place: "kraken" })),
      ])
    ).toEqual(["ETH SOL"]);
  });

  it("come one after the other when one gives what the next needs", () => {
    const day = "2026-03-01";
    const coins = [
      coin("BTC", buy(day, 0.1, 1000), sell(day, 0.1, 2000)),
      coin("SOL", buy(day, 5, 2000)),
      coin("ETH", sell(day, 1, 1000), buy("2025-01-01", 1, 10)),
    ];
    const steps = stepByStep(coins, findSwaps(coins));
    expect(steps.map((s) => (s.kind === "swap" ? s.from.coin.contract : s.kind))).toEqual([
      "buy",
      "ETH",
      "BTC",
    ]);
  });
});

describe("in Spain", () => {
  const trades = [
    buy("2022-01-01", 1, 10, { place: "Kraken" }),
    buy("2026-01-01", 1, 30, { place: "Bitvavo" }),
    sell("2026-06-01", 1, 50, { place: "Bitvavo" }),
  ];

  it("takes all places together and doesn't look at how long coins were kept", () => {
    const [lot] = matchSales("X", trades, [], "spain");
    expect(lot).toMatchObject({ boughtOn: "2022-01-01", gainUsd: 40, isLong: false });
    const outcome = sellPart(toSellable("X", 1, 20, trades, [], "spain"), 1, "2026-12-30");
    expect(outcome).toMatchObject({ shortUsd: -10, longUsd: null, next: null });
  });

  it("takes losses off gains, never below nothing", () => {
    const parts = (gains: number[]) =>
      splitByAge(gains.map((g) => ({ gainUsd: g, isLong: false })));
    expect(countIberia(parts([100, -30]))).toMatchObject({ net: 70, taxed: 70, later: 0 });
    expect(countIberia(parts([10, -30]))).toMatchObject({ net: -20, taxed: 0, later: 20 });
  });
});

describe("in Portugal", () => {
  it("counts 365 days, also over a leap year", () => {
    expect(isLongTerm("2025-03-01", "2026-02-28", "portugal")).toBe(false);
    expect(isLongTerm("2025-03-01", "2026-03-01", "portugal")).toBe(true);
    expect(isLongTerm("2024-01-01", "2024-12-31", "portugal")).toBe(true);
  });

  it("lets a new coin take over what the old one cost, with new days", () => {
    const coins = [
      coin("ETH", buy("2023-01-01", 2, 200), sell("2026-01-10", 1, 1000)),
      coin("BTC", buy("2026-01-10", 0.1, 1000), sell("2026-06-01", 0.05, 700)),
    ];
    const { sold, swaps, lots } = matchPortugal(coins);
    expect(swaps).toHaveLength(1);
    expect(sold).toEqual([
      expect.objectContaining({
        coin: { contract: "BTC" },
        boughtOn: "2026-01-10",
        costUsd: 50,
        gainUsd: 650,
        isLong: false,
      }),
    ]);
    expect(lots.get("ETH")).toEqual([{ boughtOn: "2023-01-01", amount: 1, each: 100 }]);
    expect(lots.get("BTC")![0].amount).toBeCloseTo(0.05);
  });

  it("counts a swap as a sale when nobody knows what the old coin cost", () => {
    const { sold, swaps, lots } = matchPortugal([
      coin("ETH", sell("2026-01-10", 1, 1000)),
      coin("BTC", buy("2026-01-10", 0.1, 1000)),
    ]);
    expect(swaps).toEqual([]);
    expect(sold).toMatchObject([{ coin: { contract: "ETH" }, costUsd: null }]);
    expect(lots.get("BTC")![0].each).toBeCloseTo(10_000);
  });
});

describe("in France", () => {
  it("counts the part of all coins that a sale is, as in the official example", () => {
    // Official example: 1,000 paid, then 450 received when everything was worth 1,200.
    const coins = [coin("A", buy("2020-01-01", 1, 1000), sell("2020-06-01", 0.375, 450))];
    const { sold, paid } = matchFrance(coins, () => null);
    expect(sold[0]).toMatchObject({ receivedUsd: 450, costUsd: 375, gainUsd: 75 });
    expect(paid).toBeCloseTo(625);
  });

  it("looks at the other coins too, and doesn't count swaps", () => {
    const coins = [
      coin("ETH", buy("2025-01-01", 2, 1000), sell("2025-02-01", 1, 3000)),
      coin("BTC", buy("2025-02-01", 0.1, 3000), sell("2026-03-01", 0.05, 2000)),
      coin("SOL", buy("2025-01-01", 10, 1000)),
    ];
    expect(frenchSaleDays(coins)).toEqual(["2026-03-01"]);
    const priceOn = (c: string) => ({ ETH: 4000, SOL: 200 })[c] ?? null;
    const { sold, swaps, paid, held } = matchFrance(coins, priceOn);
    expect(swaps).toHaveLength(1);
    // All of it was worth 4,000 of ETH, 2,000 of SOL and 4,000 of BTC, and had cost 2,000.
    expect(sold).toMatchObject([
      { receivedUsd: 2000, costUsd: 400, gainUsd: 1600, whole: { worth: 10_000, paid: 2000 } },
    ]);
    expect(paid).toBe(1600);
    expect(held.get("BTC")).toBeCloseTo(0.05);
  });

  it("says when a price or a purchase is missing", () => {
    const { sold } = matchFrance(
      [coin("ETH", sell("2026-03-01", 1, 100)), coin("SOL", buy("2025-01-01", 1, 50))],
      () => null
    );
    expect(sold[0]).toMatchObject({ costUsd: 50, whole: { isShort: true, unpriced: ["SOL"] } });
  });

  it("costs everything when everything is sold", () => {
    const { sold, paid } = matchFrance(
      [coin("ETH", buy("2025-01-01", 1, 100), sell("2026-03-01", 1, 70))],
      () => null
    );
    expect([sold[0].gainUsd, paid]).toEqual([-30, 0]);
  });

  it("leaves a year with sales up to 305 euros untaxed", () => {
    expect(countFrance([{ receivedUsd: 305, gainUsd: 200 }]).taxed).toBe(0);
    expect(countFrance([{ receivedUsd: 306, gainUsd: 200 }]).taxed).toBe(200);
    expect(addToYear({ received: 300, net: 100 }, 100, 50)).toMatchObject({ taxed: 150 });
    expect(addToYear({ received: 900, net: -100 }, 100, 50)).toMatchObject({ net: -50, taxed: 0 });
  });

  it("takes the same part of any amount as a gain", () => {
    const coins = [
      { held: 1, price: 3000 },
      { held: 10, price: 100 },
    ];
    expect(sellFrench({ paid: 1000, coins }, 400)).toEqual({ rate: 0.75, gain: 300 });
    expect(sellFrench({ paid: 0, coins: [] }, 0)).toEqual({ rate: 0, gain: 0 });
  });
});

it("looks at each month on its own for Brazil", () => {
  const lots = matchAverage({ contract: "ETH" }, [
    buy("2025-01-01", 10, 100_000),
    sell("2026-03-01", 1, 20_000),
    sell("2026-03-09", 1, 8_000),
    sell("2026-04-01", 2, 36_000),
    sell("2026-05-01", 1, 35_000),
  ]);
  expect(countBrazil(lots)).toEqual([
    { month: "2026-03", received: 28_000, gains: 10_000, taxed: 0 },
    { month: "2026-04", received: 36_000, gains: 16_000, taxed: 16_000 },
    { month: "2026-05", received: 35_000, gains: 25_000, taxed: 0 },
  ]);
});
