import { expect, it } from "vitest";
import { findLeft, type Stored } from "@/lib/coins-left";
import { coverAmounts } from "@/lib/hidden";
import { NATIVE } from "@/lib/tokens";

const coin = (balance: string, more: Partial<Stored> & { lentOn?: string } = {}) => ({
  chainId: 1,
  contract: NATIVE,
  symbol: "ETH",
  name: "Ethereum",
  decimals: 2,
  priceUsd: 10,
  balance,
  ...more,
});
const left = (before: Stored[], after: Stored[]) =>
  findLeft(before, after, () => undefined).map((c) => [c.chainId, Number(c.amount), Number(c.now)]);

it("finds coins that left, in part or whole, but no fees", () => {
  expect(left([coin("500")], [coin("300")])).toEqual([[1, 200, 300]]);
  expect(left([coin("500")], [])).toEqual([[1, 500, 0]]);
  expect(left([coin("500")], [coin("491")])).toEqual([]);
  expect(left([coin("500")], [coin("700")])).toEqual([]);
});

it("keeps networks apart, and lending out of it", () => {
  const lent = (balance: string) => coin(balance, { lentOn: "Aave" });
  expect(left([coin("500")], [coin("500", { chainId: 8453 })])).toEqual([[1, 500, 0]]);
  expect(left([coin("500")], [coin("100"), lent("400")])).toEqual([]);
  expect(left([lent("400")], [coin("400")])).toEqual([]);
  expect(left([coin("100"), lent("400")], [coin("100")])).toEqual([[1, 400, 100]]);
});

it("covers names that start with small letters too", () => {
  expect(coverAmounts("Sent: 2.5 stETH, 1 cbBTC on Base. 3 coins drifted")).toBe(
    "Sent: •••• stETH, •••• cbBTC on Base. 3 coins drifted"
  );
});
