import { describe, expect, it } from "vitest";
import { DAY_MS, offeredRanges, thinOut } from "@/lib/history";

const now = Date.UTC(2026, 11, 26, 12);
const ago = (days: number) => new Date(now - days * DAY_MS);

describe("offeredRanges", () => {
  it("offers a range once it shows more than the one before it", () => {
    expect(offeredRanges(null, now)).toEqual(["1D"]);
    expect(offeredRanges(ago(0.5), now)).toEqual(["1D"]);
    expect(offeredRanges(ago(2), now)).toEqual(["1D", "1W"]);
    expect(offeredRanges(ago(8), now)).toEqual(["1D", "1W", "1M"]);
    expect(offeredRanges(ago(31), now)).toEqual(["1D", "1W", "1M", "1Y"]);
  });
});

describe("thinOut", () => {
  const hourly = Array.from({ length: 72 }, (_, i) => ({ createdAt: ago((71 - i) / 24), i }));

  it("keeps every point of a short range", () => {
    expect(thinOut(hourly, "1W")).toHaveLength(72);
  });

  it("keeps the last point of each stretch, and always the newest", () => {
    const year = thinOut(hourly, "1Y");
    expect(year.length).toBeLessThanOrEqual(4);
    expect(year.at(-1)!.i).toBe(71);
    expect(thinOut(hourly, "1M").at(-1)!.i).toBe(71);
  });
});
