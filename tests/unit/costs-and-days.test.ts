import { describe, expect, it } from "vitest";
import { describe as describeAlert, TYPES } from "@/lib/alert-text";
import { es } from "@/lib/es";
import { compareExchanges, EXCHANGES } from "@/lib/exchange-fees";
import { fr } from "@/lib/fr";
import { FUNDS, keptByFund, yearsUntilDearer } from "@/lib/funds";
import { translateSentence } from "@/lib/language";
import { describeMilestone, milestones } from "@/lib/milestones";
import { MACHINES, minedPerDay, type MiningNow, workOut } from "@/lib/mining";
import { EVENTS, eventsOn, isMonthDay, pastDays } from "@/lib/on-this-day";
import { pt } from "@/lib/pt";

describe("what exchanges charge", () => {
  it("turns each fee into money, the cheapest first", () => {
    const all = compareExchanges(1000);
    expect(all).toHaveLength(EXCHANGES.length);
    expect(all.map((e) => e.atOnce)).toEqual(all.map((e) => e.atOnce).sort((a, b) => a - b));
    const kraken = all.find((e) => e.id === "kraken")!;
    expect(kraken.cost).toEqual({ atOnce: 8, waiting: 4, easy: 10 });
    expect(all.find((e) => e.id === "gemini")!.cost).toMatchObject({ atOnce: 12, easy: null });
  });

  it("never says that waiting costs more, and links to a safe page of each", () => {
    for (const { id, atOnce, waiting, source } of EXCHANGES) {
      expect(waiting, id).toBeLessThanOrEqual(atOnce);
      expect(source).toMatch(/^https:\/\//);
    }
    expect(new Set(EXCHANGES.map((e) => e.id)).size).toBe(EXCHANGES.length);
  });
});

describe("what a fund costs", () => {
  it("adds up year after year, from what is left", () => {
    expect(keptByFund(1000, 1, 1)).toBeCloseTo(10, 9);
    expect(keptByFund(1000, 1, 2)).toBeCloseTo(19.9, 9);
    expect(keptByFund(1000, 0.25, 10)).toBeCloseTo(24.72, 2);
  });

  it("knows when it has cost more than buying once", () => {
    const years = yearsUntilDearer(0.25, 0.5)!;
    expect(years).toBeCloseTo(2, 1);
    expect(keptByFund(1000, 0.25, years)).toBeCloseTo(5, 9);
    expect(yearsUntilDearer(0.25, 0)).toBeCloseTo(0, 9);
    expect(yearsUntilDearer(0, 1)).toBeNull();
  });

  it("lists each group from cheap to dear", () => {
    for (const { funds } of FUNDS) {
      expect(funds.map((f) => f.yearly)).toEqual(funds.map((f) => f.yearly).sort((a, b) => a - b));
    }
  });
});

describe("mining", () => {
  const now: MiningNow = { difficulty: 126670117964737.3, reward: 3.125, priceUsd: 50_000 };
  const s21 = MACHINES.find((m) => m.id === "s21-xp")!;

  it("earns a machine's share of the new bitcoins", () => {
    // All machines together find 144 blocks a day at this difficulty, less what the pool keeps.
    const network = (now.difficulty * 2 ** 32) / 600 / 1e12;
    expect(minedPerDay(network, now)).toBeCloseTo(144 * 3.125 * 0.98, 6);
    expect(minedPerDay(s21.terahash, now)).toBeCloseTo(0.0001313, 6);
  });

  it("takes off the electricity, and says when it is paid for", () => {
    const cheap = workOut(s21, now, 0.05, 2498);
    expect(cheap.powerPerDay).toBeCloseTo(4.374, 6);
    expect(cheap.profitPerDay).toBeCloseTo(cheap.earnedPerDay - 4.374, 9);
    expect(cheap.daysToPay).toBeCloseTo(2498 / cheap.profitPerDay, 6);
    expect(cheap.coinsInstead).toBeCloseTo(0.04996, 6);
    // At the most it may cost, nothing is left.
    expect(workOut(s21, now, cheap.mostForPower, 2498).profitPerDay).toBeCloseTo(0, 9);
    const dear = workOut(s21, now, 0.3, 2498);
    expect(dear.profitPerDay).toBeLessThan(0);
    expect(dear.daysToPay).toBeNull();
    expect(workOut(s21, now, 0.05, null)).toMatchObject({ daysToPay: null, coinsInstead: null });
  });
});

describe("on this day", () => {
  it("knows which days there are", () => {
    expect(["02-29", "12-31", "01-01"].every(isMonthDay)).toBe(true);
    for (const wrong of ["02-30", "13-01", "00-10", "1-1", "2024-01-01", "", null, ["01-01"]]) {
      expect(isMonthDay(wrong), String(wrong)).toBe(false);
    }
  });

  it("goes back to 2013, without days that aren't over or never were", () => {
    expect(pastDays("12-31", "2026-12-31")).toHaveLength(13);
    expect(pastDays("12-31", "2026-12-31")[0]).toBe("2013-12-31");
    expect(pastDays("03-12", "2026-12-31").at(-1)).toBe("2026-03-12");
    // Prices begin in May 2013.
    expect(pastDays("03-12", "2026-12-31")[0]).toBe("2014-03-12");
    expect(pastDays("02-29", "2026-12-31")).toEqual(["2016-02-29", "2020-02-29", "2024-02-29"]);
  });

  it("has real days in order, and goes round at the end of the year", () => {
    const days = EVENTS.map((e) => e.day);
    expect(days).toEqual([...days].sort());
    for (const day of days) expect(new Date(day).toISOString().slice(0, 10)).toBe(day);
    expect(eventsOn("05-22").events).toHaveLength(1);
    expect(eventsOn("12-31")).toMatchObject({ events: [], before: "12-17", after: "01-03" });
    expect(eventsOn("01-01").before).toBe("12-17");
    expect(eventsOn("12-17").before).toBe("12-16");
  });
});

describe("milestones", () => {
  const euros = { code: "EUR", perUsd: 0.5 };

  it("are 1, 2.5 and 5 with zeros", () => {
    expect(milestones(99)).toEqual({ passed: 0, next: 100 });
    expect(milestones(10_000)).toEqual({ passed: 10_000, next: 25_000 });
    expect(milestones(9_999.99)).toEqual({ passed: 5_000, next: 10_000 });
  });

  it("are only told about once, in the alert's own currency", () => {
    expect(describeMilestone(20_100, 5_000, euros)).toEqual({
      title: "Your coins passed €10,000.00",
      message: "Together they are worth €10,050.00 now. The next round number is €25,000.00.",
    });
    expect(describeMilestone(20_100, 10_000, euros)).toBeNull();
  });

  it("are told in every language", () => {
    const { title, message } = describeMilestone(10_100, 0, { code: "USD", perUsd: 1 })!;
    expect(translateSentence(es, title)).toBe("Tus monedas pasaron de $10,000.00");
    expect(translateSentence(es, message)).toBe(
      "Juntas valen $10,100.00 ahora. El próximo número redondo es $25,000.00."
    );
    for (const words of [pt, fr]) {
      expect(translateSentence(words, title)).not.toBe(title);
      expect(translateSentence(words, message)).not.toContain("round number");
    }
  });
});

it("has the texts of every list in every language", () => {
  const texts = [
    ...EVENTS.map((e) => e.text),
    ...EXCHANGES.map((e) => e.area),
    ...FUNDS.map((f) => f.title),
    ...["Buy at once", "Name a price and wait", "Simple screen"],
    ...TYPES.flatMap((t) => [t.label, t.description]),
    describeAlert({
      type: "TOTAL_ROUND",
      threshold: null,
      currency: null,
      name: null,
      symbol: null,
      wait: null,
    }),
  ];
  for (const words of [pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
  expect(EVENTS.filter((e) => !(e.text in es))).toEqual([]);
});
