import { expect, it } from "vitest";
import { asLargeAs, largeAsPath } from "@/lib/as-large-as";

it("says what a coin would cost at the size of another", () => {
  const small = { price: 2, marketCap: 1e9 };
  const large = { price: 50_000, marketCap: 1e12 };
  expect(asLargeAs(small, large)).toEqual({ price: 2000, times: 1000 });
  expect(asLargeAs(large, small)).toEqual({ price: 50, times: 0.001 });
});

it("doesn't make up a size nobody knows", () => {
  const known = { price: 2, marketCap: 1e9 };
  expect(asLargeAs({ price: 2, marketCap: null }, known)).toBeNull();
  expect(asLargeAs({ price: 2, marketCap: 0 }, known)).toBeNull();
  expect(asLargeAs({ price: null, marketCap: 1e9 }, known)).toBeNull();
  expect(asLargeAs(known, { marketCap: null })).toBeNull();
});

it("has an address for each pair", () => {
  expect(largeAsPath("solana")).toBe("/market/as-large-as/bitcoin/solana");
  expect(largeAsPath("a/b", "c&d")).toBe("/market/as-large-as/c%26d/a%2Fb");
});
