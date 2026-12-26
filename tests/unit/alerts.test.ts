import { describe, expect, it } from "vitest";
import { evaluateAlert, type AlertType } from "@/lib/alert-checker";
import { parseThreshold } from "@/lib/alert-input";
import { isDiscordWebhook } from "@/lib/notify";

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
  });
});

describe("isDiscordWebhook", () => {
  it("only accepts Discord's own webhook addresses", () => {
    expect(isDiscordWebhook("https://discord.com/api/webhooks/123/abc-DEF_1")).toBe(true);
    for (const url of [
      "http://discord.com/api/webhooks/123/abc",
      "https://discord.com.evil.test/api/webhooks/123/abc",
      "https://evil.test/https://discord.com/api/webhooks/123/abc",
      "https://discord.com/api/webhooks/123/abc/../../users",
      "http://169.254.169.254/latest",
    ]) {
      expect(isDiscordWebhook(url)).toBe(false);
    }
  });
});
