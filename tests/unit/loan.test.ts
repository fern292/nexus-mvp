import { expect, it } from "vitest";
import { afterFall, loanPath, readLoan, workOutLoan } from "@/lib/loan";

const loan = { amount: 10_000, coins: 0.5, price: 40_000, limit: 80 };

it("knows at which price the lender sells", () => {
  const { level, soldAt, room, safeLoan } = workOutLoan(loan);
  expect(level).toBeCloseTo(50);
  // Half a coin at $25,000 is $12,500, and the loan is 80% of that.
  expect(soldAt).toBeCloseTo(25_000);
  expect(room).toBeCloseTo(37.5);
  expect(safeLoan).toBeCloseTo(8000);
  expect(workOutLoan({ ...loan, amount: safeLoan }).room).toBeCloseTo(50);
  expect(workOutLoan({ ...loan, amount: 17_000 }).room).toBeLessThan(0);
});

it("says what a fall would do", () => {
  expect(afterFall(loan, 25)).toMatchObject({ price: 30_000, isSold: false });
  expect(afterFall(loan, 25).level).toBeCloseTo(66.67, 1);
  expect(afterFall(loan, 50).isSold).toBe(true);
});

it("opens the same calculation again, and leaves out what is wrong", () => {
  const url = new URL(loanPath({ ...loan, code: "EUR" }), "https://x.test");
  expect(url.pathname).toBe("/market/loan");
  expect(readLoan(Object.fromEntries(url.searchParams))).toEqual({ ...loan, code: "EUR" });
  expect(readLoan({ limit: "101", coins: "0", price: "1e5", amount: "-3" })).toEqual({});
});
