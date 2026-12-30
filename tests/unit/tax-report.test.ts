import { expect, it } from "vitest";
import type { Purchase } from "@/lib/position";
import {
  addUpLots,
  addUpRewards,
  isLongTerm,
  listRewards,
  matchAverage,
  matchSales,
  matchUk,
  nameTaxYear,
  reportYear,
  splitGains,
  taxYearOf,
} from "@/lib/tax-report";

const trade = (kind: Purchase["kind"], boughtOn: string, amount: number, paidUsd: number) => ({
  id: `${kind} ${boughtOn} ${amount}`,
  kind,
  boughtOn,
  amount,
  paidUsd,
});
const buy = trade.bind(null, "BUY");
const sell = trade.bind(null, "SELL");

it("counts a year from the day after buying", () => {
  expect(isLongTerm("2024-03-14", "2025-03-14")).toBe(false);
  expect(isLongTerm("2024-03-14", "2025-03-15")).toBe(true);
  expect(isLongTerm("2023-12-31", "2024-12-31")).toBe(false);
  expect(isLongTerm("2023-12-31", "2025-01-01")).toBe(true);
  // Around February 29 the year ends with the month.
  expect(isLongTerm("2024-02-29", "2025-02-28")).toBe(false);
  expect(isLongTerm("2024-02-29", "2025-03-01")).toBe(true);
  expect(isLongTerm("2023-02-28", "2024-02-29")).toBe(false);
  expect(isLongTerm("2023-02-28", "2024-03-01")).toBe(true);
});

it("can count the average cost of all coins instead", () => {
  // Worked out the way of the example in Canada's guide T4037: buying changes the average.
  const lots = matchAverage("LINK", [
    sell("2025-09-01", 5, 100),
    buy("2025-07-01", 10, 250),
    sell("2025-06-01", 15, 300),
    buy("2025-02-01", 10, 150),
    buy("2024-01-01", 10, 50),
  ]);
  // 20 for $200, so $10 each. Then 5 for $50 and 10 for $250, so $20 each.
  expect(lots).toMatchObject([
    { amount: 15, receivedUsd: 300, costUsd: 150, gainUsd: 150, isLong: null },
    { amount: 5, receivedUsd: 100, costUsd: 100, gainUsd: 0 },
  ]);
  expect(addUpLots(lots)).toEqual({ receivedUsd: 400, costUsd: 250, gainUsd: 150 });
});

it("says at the average cost too what nobody knows the cost of", () => {
  expect(matchAverage("LINK", [sell("2025-06-01", 4, 100), buy("2025-01-01", 1, 10)])).toEqual([
    {
      coin: "LINK",
      amount: 1,
      boughtOn: null,
      soldOn: "2025-06-01",
      receivedUsd: 25,
      costUsd: 10,
      gainUsd: 15,
      isLong: null,
    },
    {
      coin: "LINK",
      amount: 3,
      boughtOn: null,
      soldOn: "2025-06-01",
      receivedUsd: 75,
      costUsd: null,
      gainUsd: null,
      isLong: null,
    },
  ]);
  // What is bought after everything was sold starts over, also after thirds that don't add up.
  const third = 1 / 3;
  const again = [
    buy("2025-01-01", 1, 30),
    ...[1, 2, 3].map((n) => sell(`2025-02-0${n}`, third, 20)),
    buy("2025-03-01", 1, 90),
    sell("2025-04-01", 1, 100),
  ];
  expect(matchAverage("LINK", again).map((l) => l.gainUsd)).toEqual([10, 10, 10, 10]);
});

it("sells the coins that were bought first", () => {
  // Listed the latest first, as everywhere in Folioheron.
  const lots = matchSales("LINK", [
    sell("2025-06-01", 15, 300),
    buy("2025-02-01", 10, 150),
    buy("2024-01-01", 10, 50),
  ]);
  expect(lots).toEqual([
    {
      coin: "LINK",
      amount: 10,
      boughtOn: "2024-01-01",
      soldOn: "2025-06-01",
      receivedUsd: 200,
      costUsd: 50,
      gainUsd: 150,
      isLong: true,
    },
    {
      coin: "LINK",
      amount: 5,
      boughtOn: "2025-02-01",
      soldOn: "2025-06-01",
      receivedUsd: 100,
      costUsd: 75,
      gainUsd: 25,
      isLong: false,
    },
  ]);
  expect(addUpLots(lots)).toEqual({ receivedUsd: 300, costUsd: 125, gainUsd: 175 });
});

it("looks at each wallet or exchange on its own since 2025", () => {
  const at = (place: string | null, t: Purchase) => ({ ...t, place });
  const trades = [
    at("Ledger", buy("2023-01-01", 2, 20)),
    at("Coinbase", buy("2024-01-01", 2, 200)),
    at(null, buy("2024-02-01", 1, 150)),
    at("Ledger", sell("2024-06-01", 1, 300)), // before 2025: whatever was bought first
    at("coinbase", sell("2025-06-01", 4, 1200)),
    at("Ledger", sell("2025-07-01", 1, 300)),
  ];
  expect(matchSales("ETH", trades)).toMatchObject([
    { soldOn: "2024-06-01", boughtOn: "2023-01-01", costUsd: 10 },
    { amount: 2, costUsd: 200, place: "coinbase" },
    { amount: 1, costUsd: 150 },
    { amount: 1, costUsd: 10, movedFrom: "Ledger" },
    { amount: 1, costUsd: null, place: "Ledger" },
  ]);
  const own = matchSales("ETH", trades)[1];
  expect(own.movedFrom).toBeUndefined();
});

it("takes everything together when a sale has no place", () => {
  const trades = [
    { ...buy("2024-01-01", 1, 10), place: "Ledger" },
    buy("2025-01-01", 1, 50),
    sell("2025-06-01", 1, 100),
  ];
  expect(matchSales("ETH", trades)).toMatchObject([{ costUsd: 10 }]);
});

it("goes on with what an earlier sale left", () => {
  const lots = matchSales("ETH", [
    buy("2025-01-01", 0.3, 30),
    buy("2025-01-02", 1, 200),
    sell("2025-02-01", 0.1, 20),
    sell("2025-02-02", 0.2, 40),
    sell("2025-02-03", 1, 100),
  ]);
  expect(lots.map((l) => [l.amount, l.costUsd, l.gainUsd])).toEqual([
    [0.1, 10, 10],
    [expect.closeTo(0.2), 20, 20],
    [1, 200, -100],
  ]);
});

it("keeps apart what nobody knows the cost of", () => {
  const lots = matchSales("SOL", [
    buy("2025-01-01", 1, 100),
    sell("2025-01-05", 4, 800),
    buy("2025-02-01", 5, 1),
  ]);
  expect(lots).toMatchObject([
    { amount: 1, receivedUsd: 200, gainUsd: 100, isLong: false },
    { amount: 3, receivedUsd: 600, boughtOn: null, costUsd: null, gainUsd: null, isLong: null },
  ]);
});

it("adds up to the cent", () => {
  const thirds = [1, 2, 3].map((day) => buy(`2025-01-0${day}`, 1, 10 / 3));
  const lots = matchSales("X", [...thirds, sell("2025-02-01", 3, 100)]);
  expect(lots.map((l) => l.receivedUsd)).toEqual([33.33, 33.33, 33.34]);
  expect(addUpLots(lots)).toEqual({ receivedUsd: 100, costUsd: 9.99, gainUsd: 90.01 });
});

it("reports one year, and the latest without a choice", () => {
  const lots = matchSales("X", [
    buy("2023-01-01", 9, 9),
    sell("2025-05-01", 1, 2),
    sell("2024-05-01", 1, 2),
    sell("2025-03-01", 1, 2),
  ]);
  expect(reportYear(lots, [], null)).toMatchObject({
    years: [2025, 2024],
    year: 2025,
    lots: [{ soldOn: "2025-03-01" }, { soldOn: "2025-05-01" }],
  });
  expect(reportYear(lots, [], 2024).lots).toHaveLength(1);
  expect(reportYear(lots, [], 1999).year).toBe(2025);
  expect(reportYear([], [], null)).toMatchObject({ years: [], lots: [] });
});

it("counts rewards as income, and as what those coins cost", () => {
  const coin = { contract: "SOL" };
  const trades = [
    { ...buy("2025-01-01", 1, 100), isReward: true },
    { ...buy("2025-01-08", 2, 300), isReward: true },
    sell("2026-01-05", 3, 700),
  ];
  const [lots, rewards] = [matchSales(coin, trades), listRewards(coin, trades)];
  const report = reportYear(lots, rewards, 2025);
  expect(report).toMatchObject({ years: [2026, 2025], lots: [], rewards: [{ usd: 100 }, {}] });
  expect(addUpRewards(report.rewards)).toEqual([{ coin, amount: 3, usd: 400, times: 2 }]);
  expect(addUpLots(lots).gainUsd).toBe(300);
});

it("takes a purchase's day and cost along when its coins are moved", () => {
  const at = (place: string, t: Purchase) => ({ ...t, place });
  const move = (day: string, amount: number, from: string, to: string) => ({
    id: day,
    day,
    amount,
    from,
    to,
  });
  const trades = [
    at("Coinbase", buy("2023-01-01", 10, 100)),
    at("Coinbase", buy("2025-02-01", 10, 300)),
    at("Ledger", buy("2025-03-01", 10, 500)),
    at("Ledger", sell("2025-06-01", 12, 1200)),
  ];
  const short = (moves: ReturnType<typeof move>[]) =>
    matchSales("LINK", trades, moves).map((l) => [
      l.boughtOn,
      l.amount,
      l.costUsd,
      l.movedFrom,
      l.isAssumed,
    ]);
  // Without a note the Ledger sells its own first, and Folioheron guesses the rest.
  expect(short([])).toEqual([
    ["2025-03-01", 10, 500, undefined, undefined],
    ["2023-01-01", 2, 20, "Coinbase", true],
  ]);
  // Four of the oldest went over, so those are the first the Ledger sells.
  expect(short([move("2025-04-01", 4, "coinbase", "Ledger")])).toEqual([
    ["2023-01-01", 4, 40, "Coinbase", undefined],
    ["2025-03-01", 8, 400, undefined, undefined],
  ]);
  // A move after the sale, or from a place without coins, changes nothing.
  expect(short([move("2025-06-02", 4, "Coinbase", "Ledger")])).toEqual(short([]));
  expect(short([move("2025-04-01", 4, "Kraken", "Ledger")])).toEqual(short([]));
  // Through another place, on the day of the sale.
  expect(
    short([
      move("2025-04-01", 4, "Coinbase", "Kraken"),
      move("2025-06-01", 4, "Kraken", "Ledger"),
    ])[0]
  ).toEqual(["2023-01-01", 4, 40, "Coinbase", undefined]);
});

it("never makes or loses coins or costs by moving them", () => {
  const place = "A";
  const trades = [
    { ...buy("2025-01-02", 3, 30), place },
    buy("2025-01-03", 5, 100),
    { ...sell("2025-05-01", 8, 800), place: "B" },
  ];
  for (const amount of [0.5, 3, 3.0000001, 6, 8, 50]) {
    const moves = [{ id: "m", day: "2025-02-01", amount, from: "A", to: "B" }];
    const lots = matchSales("LINK", trades, moves);
    const total = addUpLots(lots);
    expect(lots.reduce((sum, l) => sum + l.amount, 0)).toBeCloseTo(8);
    expect(total.costUsd).toBeCloseTo(130, 1);
    expect(total.receivedUsd).toBeCloseTo(800);
  }
});

/** What a day's sales cost and made, in whole pounds as in HMRC's examples. */
const ukGains = (trades: Purchase[]) => {
  const days: Record<string, number> = {};
  for (const { soldOn, gainUsd } of matchUk("TOKEN", trades)) {
    days[soldOn] = (days[soldOn] ?? 0) + gainUsd!;
  }
  return Object.fromEntries(Object.entries(days).map(([day, gain]) => [day, Math.round(gain)]));
};

it("matches sales the way of the examples in HMRC's Cryptoassets Manual", () => {
  // CRYPTO22252, the same day.
  const same = [
    buy("2025-01-01", 5000, 500),
    sell("2025-06-23", 1000, 800),
    buy("2025-06-23", 1600, 1000),
    sell("2025-06-23", 500, 600),
  ];
  // They round the cost up to £938, which makes it £462.
  expect(matchUk("B", same)).toMatchObject([
    { amount: 1500, costUsd: 937.5, gainUsd: 462.5, rule: "same day" },
  ]);
  // 5,100 are left for £562.50.
  expect(matchUk("B", [...same, sell("2025-12-01", 5100, 0)]).at(-1)).toMatchObject({
    costUsd: 562.5,
    rule: "pool",
  });

  // CRYPTO22253, the 30 days after.
  const soon = [
    buy("2024-01-01", 2000, 1000),
    sell("2025-03-31", 1000, 400),
    sell("2025-04-20", 500, 150),
    buy("2025-04-21", 700, 175),
    buy("2025-04-28", 500, 100),
    buy("2025-05-01", 500, 150),
  ];
  expect(ukGains(soon)).toEqual({ "2025-03-31": 165, "2025-04-20": 20 });
  expect(matchUk("C", soon).map((l) => [l.amount, l.boughtOn, l.costUsd])).toEqual([
    [700, "2025-04-21", 175],
    [300, "2025-04-28", 60],
    [200, "2025-04-28", 40],
    [300, "2025-05-01", 90],
  ]);
  expect(matchUk("C", [...soon, sell("2025-12-01", 2200, 0)]).at(-1)).toMatchObject({
    costUsd: 1060,
  });

  // CRYPTO22254, the same day and the pool.
  const both = [
    buy("2024-01-01", 8000, 1000),
    sell("2025-01-31", 5000, 500),
    buy("2025-01-31", 4000, 320),
    buy("2025-01-31", 1000, 75),
    buy("2025-01-31", 1000, 70),
    sell("2025-01-31", 2000, 142),
    buy("2025-01-31", 500, 35),
  ];
  expect(matchUk("D", both)).toMatchObject([
    { amount: 6500, costUsd: 500 },
    { amount: 500, costUsd: 62.5 },
  ]);
  expect(addUpLots(matchUk("D", both))).toEqual({
    receivedUsd: 642,
    costUsd: 562.5,
    gainUsd: 79.5,
  });

  // CRYPTO22255, the 30 days after and the pool.
  expect(
    ukGains([
      buy("2024-01-01", 14000, 200000),
      sell("2025-08-30", 4000, 160000),
      buy("2025-09-11", 500, 17500),
    ])
  ).toEqual({ "2025-08-30": 92500 });

  // CRYPTO22256, all three.
  expect(
    ukGains([
      buy("2024-01-01", 100000, 300000),
      buy("2025-07-31", 10000, 45000),
      sell("2025-07-31", 30000, 150000),
      sell("2025-08-05", 20000, 100000),
      buy("2025-08-06", 50000, 225000),
      sell("2025-08-07", 100000, 150000),
    ])
  ).toEqual({ "2025-07-31": 15000, "2025-08-05": 10000, "2025-08-07": -163636 });
});

it("leaves a purchase on day 31 out, and says what nobody knows the cost of", () => {
  const trades = [buy("2025-01-01", 1, 10), sell("2025-03-01", 1, 30)];
  expect(matchUk("X", [...trades, buy("2025-03-31", 1, 25)])[0]).toMatchObject({ costUsd: 25 });
  expect(matchUk("X", [...trades, buy("2025-04-01", 1, 25)])[0]).toMatchObject({ costUsd: 10 });
  expect(matchUk("X", [buy("2025-01-01", 1, 10), sell("2025-06-01", 4, 100)])).toMatchObject([
    { amount: 1, receivedUsd: 25, costUsd: 10, gainUsd: 15 },
    { amount: 3, receivedUsd: 75, costUsd: null, gainUsd: null },
  ]);
  // Three tenths are three tenths, however they were bought.
  expect(
    matchUk("X", [buy("2025-01-01", 0.1, 1), buy("2025-01-02", 0.2, 2), sell("2025-06-01", 0.3, 9)])
  ).toMatchObject([{ costUsd: 3, gainUsd: 6 }]);
});

it("has a tax year that begins on April 6 for the UK", () => {
  expect([taxYearOf("2026-04-05", "uk"), taxYearOf("2026-04-06", "uk")]).toEqual([2025, 2026]);
  expect(taxYearOf("2026-04-05")).toBe(2026);
  expect([nameTaxYear(2025, "uk"), nameTaxYear(1999, "uk"), nameTaxYear(2025, "first")]).toEqual([
    "2025/26",
    "1999/00",
    "2025",
  ]);
  const coin = { contract: "x" };
  const lots = matchUk(coin, [
    buy("2024-01-01", 3, 30),
    sell("2026-04-05", 1, 50),
    sell("2026-04-06", 1, 4),
  ]);
  const report = reportYear(lots, [], null, "uk");
  expect(report).toMatchObject({ years: [2026, 2025], year: 2026, lots: [{ gainUsd: -6 }] });
  expect(splitGains(lots)).toEqual({ gainsUsd: 40, lossesUsd: 6 });
});

it("has a tax year that begins on July 1 for Australia", () => {
  expect([taxYearOf("2026-06-30", "australia"), taxYearOf("2026-07-01", "australia")]).toEqual([
    2025, 2026,
  ]);
  expect(nameTaxYear(2025, "australia")).toBe("2025–26");
  expect([taxYearOf("2026-06-30", "germany"), nameTaxYear(2026, "germany")]).toEqual([
    2026,
    "2026",
  ]);
});

it("always looks at each place on its own for Germany and Australia", () => {
  // Before 2025 the United States took all coins together, whatever place they were in.
  const trades = [
    { ...buy("2022-01-01", 1, 10), place: "Kraken" },
    { ...buy("2023-01-01", 1, 30), place: "Bitvavo" },
    { ...sell("2023-06-01", 1, 50), place: "Bitvavo" },
  ];
  expect(matchSales("X", trades)).toMatchObject([{ boughtOn: "2022-01-01", isLong: true }]);
  for (const method of ["germany", "australia"] as const) {
    const [lot] = matchSales("X", trades, [], method);
    expect(lot).toMatchObject({ boughtOn: "2023-01-01", gainUsd: 20, isLong: false });
    expect(lot.isAssumed).toBeUndefined();
  }
});
