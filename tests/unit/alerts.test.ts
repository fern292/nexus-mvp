import { describe, expect, it } from "vitest";
import { evaluateAlert } from "@/lib/alert-checker";
import { evaluateTotal } from "@/lib/total-alerts";
import type { AlertType } from "@/lib/alert-text";
import { parseCurrency, parseThreshold } from "@/lib/alert-input";

const alert = (type: AlertType, threshold: number | null) => ({
  type,
  threshold,
  assetName: "Chainlink",
});

describe("evaluateAlert", () => {
  it("fires a price alert at the threshold itself", () => {
    expect(evaluateAlert(alert("PRICE_ABOVE", 10), { usd: 10, change24h: 0 }).met).toBe(true);
    expect(evaluateAlert(alert("PRICE_ABOVE", 10), { usd: 9.99, change24h: 0 }).met).toBe(false);
    expect(evaluateAlert(alert("PRICE_BELOW", 10), { usd: 10, change24h: 0 }).met).toBe(true);
    expect(evaluateAlert(alert("PRICE_BELOW", 10), { usd: 10.01, change24h: 0 }).met).toBe(false);
  });

  it("fires a drop alert on falls only, with 10% as the default", () => {
    expect(evaluateAlert(alert("VALUE_DROP", 5), { usd: 7, change24h: -5 }).met).toBe(true);
    expect(evaluateAlert(alert("VALUE_DROP", 5), { usd: 7, change24h: 12 }).met).toBe(false);
    expect(evaluateAlert(alert("VALUE_DROP", null), { usd: 7, change24h: -9.9 }).met).toBe(false);
    expect(evaluateAlert(alert("VALUE_DROP", null), { usd: 7, change24h: -10 }).met).toBe(true);
  });

  it("fires a rise alert on rises only, and says how far", () => {
    expect(evaluateAlert(alert("VALUE_RISE", 5), { usd: 7, change24h: -12 }).met).toBe(false);
    expect(evaluateAlert(alert("VALUE_RISE", null), { usd: 7, change24h: 9.9 }).met).toBe(false);
    expect(evaluateAlert(alert("VALUE_RISE", 5), { usd: 7, change24h: 12 })).toEqual({
      met: true,
      title: "Chainlink rose 12.0%",
      message: "Chainlink rose 12.0% in 24 hours and is now at $7.00.",
    });
  });

  it("compares a price with what was paid", () => {
    const at = (type: AlertType, usd: number, paid: number | null = 10) =>
      evaluateAlert(alert(type, 20), { usd, change24h: 0 }, null, paid);
    expect(at("COST_ABOVE", 12.04)).toEqual({
      met: true,
      title: "Chainlink is 20.4% above what you paid",
      message: "Chainlink is at $12.04, 20.4% above what you paid on average.",
    });
    expect(at("COST_ABOVE", 11.9)).toEqual({ met: false, isNear: true });
    expect(at("COST_ABOVE", 11)).toEqual({ met: false, isNear: false });
    expect(at("COST_ABOVE", 5).met).toBe(false);
    expect(at("COST_BELOW", 7.5).message).toBe(
      "Chainlink is at $7.50, 25.0% below what you paid on average."
    );
    expect(at("COST_BELOW", 13).met).toBe(false);
    // Nothing was paid, or nobody knows what.
    expect(at("COST_ABOVE", 100, null)).toEqual({ met: false });
    expect(at("COST_ABOVE", 100, 0)).toEqual({ met: false });
  });

  it("knows the highest and lowest price of a year", () => {
    const year = { high: 20, low: 5 };
    const at = (type: AlertType, usd: number) =>
      evaluateAlert(alert(type, null), { usd, change24h: 0 }, year);
    expect(at("YEAR_HIGH", 20.5)).toEqual({
      met: true,
      title: "Chainlink is at its highest price in a year",
      message: "Chainlink is at $20.50. In the year before, its highest price was $20.00.",
    });
    expect(at("YEAR_HIGH", 20)).toEqual({ met: false, isNear: true });
    expect(at("YEAR_HIGH", 18)).toEqual({ met: false, isNear: false });
    expect(at("YEAR_LOW", 4.9).message).toContain("its lowest price was $5.00");
    expect(at("YEAR_LOW", 5.1)).toEqual({ met: false, isNear: true });
    expect(at("YEAR_LOW", 6)).toEqual({ met: false, isNear: false });
    // Nobody has a year of prices for this one.
    expect(evaluateAlert(alert("YEAR_LOW", null), { usd: 1, change24h: 0 }, null).met).toBeNull();
  });

  it("isn't ready again while the coin stays on the edge", () => {
    const at = (type: AlertType, change24h: number) =>
      evaluateAlert(alert(type, 10), { usd: 7, change24h }).isNear;
    expect(at("VALUE_RISE", 9.5)).toBe(true);
    expect(at("VALUE_RISE", 8)).toBe(false);
    expect(at("VALUE_DROP", -9.5)).toBe(true);
    expect(at("VALUE_DROP", 9.5)).toBe(false);
  });

  it("says it doesn't know when there is no price, instead of saying no", () => {
    expect(evaluateAlert(alert("PRICE_BELOW", 10), undefined).met).toBeNull();
    expect(evaluateAlert(alert("VALUE_DROP", 5), { usd: 7, change24h: null }).met).toBeNull();
  });

  it("names the token and both prices", () => {
    const { title, message } = evaluateAlert(alert("PRICE_ABOVE", 8), { usd: 8.5, change24h: 1 });
    expect(title).toBe("Chainlink is above $8.00");
    expect(message).toBe("Chainlink is at $8.50. Your alert was set for above $8.00.");
  });
});

describe("evaluateTotal", () => {
  const move = (percent: number) => ({
    totalUsd: 900,
    change24hUsd: percent > 0 ? 100 : -100,
    change24hPercent: percent,
  });

  it("fires on its own side only, with 10% as the default", () => {
    expect(evaluateTotal("TOTAL_DROP", null, move(-10)).met).toBe(true);
    expect(evaluateTotal("TOTAL_DROP", 5, move(12)).met).toBe(false);
    expect(evaluateTotal("TOTAL_RISE", 5, move(12)).met).toBe(true);
    expect(evaluateTotal("TOTAL_RISE", 5, null).met).toBeNull();
    expect(evaluateTotal("TOTAL_DROP", 10, move(-10))).toMatchObject({
      title: "Your coins fell 10.0% in a day",
      message: "Together they are worth $900.00 now, $100.00 less than 24 hours ago.",
    });
  });

  it("isn't ready again while the total stays on the edge", () => {
    expect(evaluateTotal("TOTAL_DROP", 10, move(-9.5)).isNear).toBe(true);
    expect(evaluateTotal("TOTAL_DROP", 10, move(-8)).isNear).toBe(false);
  });
});

describe("parseThreshold", () => {
  it("accepts prices as people type them", () => {
    expect(parseThreshold("0.0154", "PRICE_ABOVE")).toBe("0.0154");
    expect(parseThreshold(1600, "PRICE_BELOW")).toBe("1600");
    expect(parseThreshold("", "VALUE_DROP")).toBeNull();
  });

  it.each(["", "0", "-3", "abc", "1e9", "Infinity"])("refuses %j as a price", (value) => {
    expect(() => parseThreshold(value, "PRICE_ABOVE")).toThrow();
  });

  it("refuses a drop of more than 100%", () => {
    expect(() => parseThreshold("150", "VALUE_DROP")).toThrow();
    expect(() => parseThreshold("150", "TOTAL_DROP")).toThrow();
    expect(() => parseThreshold("150", "COST_BELOW")).toThrow();
    expect(parseThreshold("150", "COST_ABOVE")).toBe("150");
    expect(parseThreshold("150", "TOTAL_RISE")).toBe("150");
    expect(parseThreshold("150", "VALUE_RISE")).toBe("150");
    expect(() => parseThreshold("1001", "TOTAL_RISE")).toThrow();
  });
});

it("takes only a currency there is a rate for, and none for dollars", () => {
  expect(parseCurrency("EUR", "PRICE_ABOVE")).toBe("EUR");
  expect(parseCurrency("USD", "PRICE_ABOVE")).toBeNull();
  expect(parseCurrency(undefined, "PRICE_ABOVE")).toBeNull();
  expect(parseCurrency("EUR", "TOTAL_DROP")).toBeNull();
  expect(() => parseCurrency("XXX", "PRICE_ABOVE")).toThrow("doesn't know that currency");
});
