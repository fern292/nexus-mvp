import { expect, it } from "vitest";
import { buyingDays, followPlan, nextTime, timeOf } from "@/lib/buying-plan";

const day = (time: Date) => time.toISOString().slice(0, 10);

it("counts weeks and months from the first day", () => {
  const start = new Date("2026-01-31T09:00:00Z");
  expect([0, 1, 2, 3, 12].map((n) => day(timeOf(start, "month", n)))).toEqual([
    "2026-01-31",
    "2026-02-28",
    "2026-03-31",
    "2026-04-30",
    "2027-01-31",
  ]);
  expect(day(timeOf(start, "week", 2))).toBe("2026-02-14");
  expect(day(timeOf(start, "two-weeks", 2))).toBe("2026-02-28");
  // Missed ones aren't made up for, and one that is now is over.
  expect(nextTime(start, "week", new Date("2026-02-20T00:00:00Z"))).toEqual(
    new Date("2026-02-21T09:00:00Z")
  );
  expect(nextTime(start, "month", start)).toEqual(new Date("2026-02-28T09:00:00Z"));
  expect(nextTime(start, "month", new Date("2025-01-01"))).toEqual(start);
});

it("lists the days up to today", () => {
  const now = new Date("2026-03-15T18:00:00Z");
  expect(buyingDays(1, "month", now)).toHaveLength(13);
  expect(buyingDays(1, "month", now)[0]).toBe("2025-03-15");
  expect(buyingDays(1, "month", now).at(-1)).toBe("2026-03-15");
  expect(buyingDays(5, "week", now).length).toBeGreaterThan(260);
});

it("adds up what regular buying made", () => {
  const prices: Record<string, number> = { "2026-01-02": 10, "2026-01-03": 5 };
  const days = ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"];
  // The coin had no price on the first day. Today's is the one of now.
  expect(followPlan(days, 100, (d) => prices[d], { day: "2026-01-04", usd: 20 })).toEqual({
    since: "2026-01-02",
    times: 3,
    paidUsd: 300,
    worthUsd: 700,
    onceUsd: 600,
    points: [
      { at: "2026-01-02", paidUsd: 100, worthUsd: 100 },
      { at: "2026-01-03", paidUsd: 200, worthUsd: 150 },
      { at: "2026-01-04", paidUsd: 300, worthUsd: 700 },
    ],
  });
  expect(
    followPlan(["2026-01-01"], 100, () => undefined, { day: "2026-01-04", usd: 1 })
  ).toBeNull();
});
