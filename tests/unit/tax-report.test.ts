import { expect, it } from "vitest";
import type { Purchase } from "@/lib/position";
import {
  addUpLots,
  addUpRewards,
  isLongTerm,
  listRewards,
  matchAverage,
  matchSales,
  reportYear,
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
