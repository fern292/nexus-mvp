import { describe, expect, it } from "vitest";
import { rankTokens } from "@/lib/token-search";
import { COINS, ETH, KNOWN_TOKENS } from "@/lib/tokens";
import { parseAmount, parsePortfolioName } from "@/lib/tracking";

describe("parseAmount", () => {
  it("keeps every digit", () => {
    expect(parseAmount("1.5", 6)).toBe("1500000");
    expect(parseAmount(" 1,234,567.000000000000000001 ", 18)).toBe("1234567000000000000000001");
    expect(parseAmount(".25", 2)).toBe("25");
    expect(parseAmount("7", 0)).toBe("7");
    expect(parseAmount("1.500000000", 1)).toBe("15");
  });

  it.each(["", "0", "0.0", ".", "-1", "1e5", "1,5", "abc", "1.2.3", null, {}, "9".repeat(16)])(
    "refuses %j",
    (value) => expect(() => parseAmount(value, 18)).toThrow()
  );

  it("doesn't round away what the token can't hold", () => {
    expect(() => parseAmount("1.2345678", 6)).toThrow("6 decimals");
  });
});

it("cleans up portfolio names", () => {
  expect(parsePortfolioName("  Long   term ")).toBe("Long term");
  expect(() => parsePortfolioName(" ")).toThrow();
  expect(() => parsePortfolioName("x".repeat(41))).toThrow();
});

describe("rankTokens", () => {
  const all = [ETH, ...COINS, ...KNOWN_TOKENS];
  const find = (query: string) => rankTokens(all, query).map((t) => t.symbol);

  it("puts the exact symbol first, then names that start with it", () => {
    expect(find("eth").slice(0, 2)).toEqual(["ETH", "ETHFI"]);
    expect(find("enjin")[0]).toBe("ENJ");
    expect(find("bitcoin").slice(0, 2)).toEqual(["BTC", "BCH"]);
    expect(find("BTC")).toContain("WBTC");
    expect(find("nothing like this")).toEqual([]);
  });

  it("stores no token twice", () => {
    expect(new Set(all.map((t) => t.contract)).size).toBe(all.length);
  });
});
