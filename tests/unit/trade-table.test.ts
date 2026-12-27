import { describe, expect, it } from "vitest";
import type { Trade } from "@/lib/purchases";
import { readTradeFile } from "@/lib/trade-files";
import { salesByYear, writeCsv } from "@/lib/trade-table";

const trade = (more: Partial<Trade>): Trade => ({
  id: "1",
  kind: "BUY",
  boughtOn: "2025-01-02",
  amount: 1,
  paidUsd: 10,
  gainUsd: null,
  coin: { contract: "native", id: "ethereum", symbol: "ETH", name: "Ethereum" },
  ...more,
});

describe("writeCsv", () => {
  it("can be read back, whatever a coin is called", () => {
    const coin = { contract: "0xabc", id: null, symbol: '=1+"1",', name: "@SUM(A1)" };
    const csv = writeCsv([trade({ coin, amount: 0.00000012 }), trade({ kind: "SELL" })]);
    // Nothing that a spreadsheet would run as a formula.
    expect(csv).not.toMatch(/(^|,|")[=+@-]/m);
    expect(csv).toContain("0.00000012");
    expect(readTradeFile(csv).trades).toEqual([
      {
        kind: "BUY",
        day: "2025-01-02",
        symbol: '=1+"1",',
        contract: "0xabc",
        amount: 1.2e-7,
        usd: 10,
      },
      { kind: "SELL", day: "2025-01-02", symbol: "ETH", contract: "native", amount: 1, usd: 10 },
    ]);
  });
});

describe("salesByYear", () => {
  it("adds up sales only, and counts those without a cost", () => {
    expect(
      salesByYear([
        trade({ kind: "SELL", boughtOn: "2024-12-31", paidUsd: 5, gainUsd: -2 }),
        trade({ kind: "SELL", boughtOn: "2025-01-01", paidUsd: 7, gainUsd: 3 }),
        trade({ kind: "SELL", boughtOn: "2025-02-01", paidUsd: 8 }),
        trade({}),
      ])
    ).toEqual([
      { year: 2025, sales: 2, receivedUsd: 15, gainUsd: 3, unknown: 1 },
      { year: 2024, sales: 1, receivedUsd: 5, gainUsd: -2, unknown: 0 },
    ]);
  });
});
