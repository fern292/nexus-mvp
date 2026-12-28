import { expect, it } from "vitest";
import { addressOn, isCoinKey, keyOf, NETWORKS } from "@/lib/networks";

const [ethereum, base, arbitrum, , polygon] = NETWORKS;
const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const OTHER = "0x00000000000000000000000000000000000000aa";

it("has every listed token under a coin's key, once", () => {
  for (const { tokens } of NETWORKS) {
    for (const t of tokens) {
      expect(isCoinKey(t.contract), t.symbol).toBe(true);
      expect(t.address, t.symbol).toMatch(/^0x[\da-f]{40}$/);
      expect(t.decimals).toBeGreaterThan(0);
    }
    // A coin that is lent out has the key of the coin itself.
    const spots = tokens.map((t) => `${t.contract} ${t.lentOn ?? ""}`);
    expect(new Set(spots).size).toBe(tokens.length);
    expect(new Set(tokens.map((t) => t.address)).size).toBe(tokens.length);
  }
});

it("keeps the same coin under one key, and other tokens apart", () => {
  expect(keyOf(base, "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913")).toBe(USDC);
  expect(addressOn(arbitrum, USDC)).toBe("0xaf88d065e77c8cc2239327c5edb3a432268e5831");
  expect([ethereum, base, arbitrum].map((n) => keyOf(n, OTHER))).toEqual([
    OTHER,
    `base:${OTHER}`,
    `arbitrum:${OTHER}`,
  ]);
  expect(addressOn(base, `base:${OTHER}`)).toBe(OTHER);
  // The same address on another network can be anybody's token.
  expect(addressOn(arbitrum, `base:${OTHER}`)).toBeNull();
  expect(addressOn(base, OTHER)).toBeNull();
});

it("has one key for the coin a network runs on, also where it looks like a token", () => {
  for (const { native, tokens, wrapped } of NETWORKS) {
    expect(isCoinKey(native.contract)).toBe(true);
    expect(tokens.some((t) => t.symbol === wrapped && !t.lentOn)).toBe(true);
  }
  expect(keyOf(polygon, "0x0000000000000000000000000000000000001010")).toBe(
    polygon.native.contract
  );
  expect(polygon.native.symbol).toBe("POL");
});

it("knows a coin's key from anything else", () => {
  for (const key of ["", "base", `solana:${OTHER}`, "base:0x12", `base:${OTHER}/x`, "coingecko:"]) {
    expect(isCoinKey(key), key).toBe(false);
  }
});
