import { expect, it } from "vitest";
import { progressOf } from "@/lib/goal-plan";

const now = Date.parse("2026-01-01T00:00:00Z");

it("says how far along a goal is", () => {
  expect(progressOf({ usd: 1000, by: null }, 250, now)).toEqual({
    percent: 25,
    missingUsd: 750,
    monthlyUsd: null,
    isLate: false,
  });
  // Not there until it is.
  expect(progressOf({ usd: 1000, by: null }, 999.99, now).percent).toBe(99);
  expect(progressOf({ usd: 1000, by: "2025-01-01" }, 1200, now)).toEqual({
    percent: 100,
    missingUsd: 0,
    monthlyUsd: null,
    isLate: false,
  });
  // Someone can owe more than they have.
  expect(progressOf({ usd: 1000, by: null }, -5, now).percent).toBe(0);
});

it("says what is missing each month, up to the day", () => {
  expect(progressOf({ usd: 2200, by: "2026-12-31" }, 1000, now).monthlyUsd).toBeCloseTo(100, 0);
  expect(progressOf({ usd: 2200, by: "2026-01-05" }, 1000, now).monthlyUsd).toBe(1200);
  expect(progressOf({ usd: 2200, by: "2025-12-31" }, 1000, now)).toMatchObject({
    monthlyUsd: null,
    isLate: true,
  });
});
