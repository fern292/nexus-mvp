import { expect, it } from "vitest";
import type { Purchase } from "@/lib/position";
import {
  addUpLots,
  addUpRewards,
  isLongTerm,
  listRewards,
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

it("sells the coins that were bought first", () => {
  // Listed the latest first, as everywhere in Nexus.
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
