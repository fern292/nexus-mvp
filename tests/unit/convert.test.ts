import { describe, expect, it } from "vitest";
import { coinText, moneyAmounts, moneyText, pairPath, readPair } from "@/lib/convert";
import { readNumber } from "@/lib/typed-number";

describe("the converter", () => {
  it("has an address for every coin and currency, and reads it back", () => {
    expect(pairPath("bitcoin", "EUR")).toBe("/market/convert/bitcoin-to-eur");
    expect(pairPath("bitcoin", "EUR", "2024-03-03")).toBe(
      "/market/convert/bitcoin-to-eur?day=2024-03-03"
    );
    for (const coin of ["bitcoin", "road-to-usd", "coingecko:a-to-eur", "0xabc", "a&b"]) {
      const pair = decodeURIComponent(pairPath(coin, "MXN").split("/").at(-1)!);
      expect(readPair(pair)).toEqual({ coin, code: "MXN" });
    }
    for (const wrong of ["bitcoin", "bitcoin-to-xyz", "-to-eur", "bitcoin-to-EUR", ""]) {
      expect(readPair(wrong)).toBeNull();
    }
    expect(readPair(`${"a".repeat(101)}-to-eur`)).toBeNull();
  });

  it("writes amounts in a way that can be typed on, without losing much", () => {
    expect(moneyText(49_300, "USD")).toBe("49300.00");
    expect(moneyText(1234.5, "JPY")).toMatch(/^123[45]$/);
    expect(moneyText(0.0243, "USD")).toBe("0.0243");
    expect(coinText(123_456_789.123)).toBe("123456789.123");
    expect(coinText(0.00001234567)).toBe("0.0000123457");
    for (const n of [0, 0.00000002, 0.02, 1, 1_234, 1_234.567, 5e9]) {
      for (const text of [coinText(n), moneyText(n, "USD"), moneyText(n, "CLP")]) {
        const back = readNumber(text);
        expect(Math.abs(back - n)).toBeLessThanOrEqual(Math.max(n * 1e-3, n >= 1 ? 0.5 : 0));
      }
    }
  });

  it("offers round amounts as large as people use in each currency", () => {
    expect(moneyAmounts({ code: "EUR", perUsd: 0.9 })[0]).toBe(10);
    expect(moneyAmounts({ code: "COP", perUsd: 4_000 })[0]).toBe(100_000);
    expect(moneyAmounts({ code: "KWD", perUsd: 0.3 })[0]).toBe(10);
  });
});
