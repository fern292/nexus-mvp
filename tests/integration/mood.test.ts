import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/mood/route";
import { type Mood, moodOn } from "@/lib/mood";
import { storedMood } from "@/lib/read-mood";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(request("/")), status)) as unknown as { data: Mood; error?: string };

describe("the arithmetic", () => {
  /** A price that swings by 1% each day around 100, for a year. */
  const calm = Array.from({ length: 365 }, (_, i) => (i % 2 === 0 ? 100 : 101));
  const other = calm.map((p) => p / 10);

  it("is in the middle when nothing happens, but at its high", () => {
    const { parts } = moodOn(365, [...calm, 100.5], [[...other, 10]])!;
    expect(parts.trend.score).toBeCloseTo(50, -1);
    expect(parts.calm.score).toBeCloseTo(50, -1);
    expect(parts.distance.score).toBeGreaterThan(98);
  });

  it("is fear after a fall, and greed after a rise", () => {
    const fallen = [...calm.slice(0, 335), ...Array.from({ length: 31 }, (_, i) => 100 - i * 2)];
    const low = moodOn(365, fallen, [fallen, fallen])!;
    expect(low.parts.breadth).toEqual({ value: 0, score: 0 });
    expect(low.parts.distance.value).toBeCloseTo((40 / 101 - 1) * 100, 6);
    expect(low.score).toBeLessThan(20);
    const risen = [...calm.slice(0, 335), ...Array.from({ length: 31 }, (_, i) => 100 + i * 2)];
    const high = moodOn(365, risen, [risen, fallen])!;
    expect(high.parts.breadth.value).toBeCloseTo((2 / 3) * 100, 6);
    expect(high.parts.trend.score).toBe(100);
    expect(high.score).toBeGreaterThan(60);
  });

  it("isn't known without enough prices", () => {
    expect(moodOn(200, calm, [])).toBeNull();
    expect(moodOn(365, [...calm, undefined], [])).toBeNull();
    const gaps = calm.map((p, i) => (i % 3 === 0 ? undefined : p));
    expect(moodOn(365, [...gaps, 100], [])).toBeNull();
  });
});

describe("the page", () => {
  /** Every coin of the market has a line of its own, and Tether stays at $1. */
  const setPrices = () => {
    const prices: Record<string, unknown> = {};
    const add = (key: string, usd: number, daily: (ago: number) => number) =>
      (prices[key] = { usd, change24h: 0, daily });
    add("coingecko:bitcoin", 49300, (ago) => 49000 * (1 + Math.sin(ago) / 50));
    add("native", 1597, (ago) => 1600 * (1 + Math.sin(ago * 1.7) / 30));
    fake.state.prices = prices as typeof fake.state.prices;
  };

  it("works it out once an hour, for everyone", async () => {
    setPrices();
    expect(await storedMood()).toBeNull();
    const { data } = await read();
    expect(data.score).toBeGreaterThan(0);
    expect(data.score).toBeLessThan(100);
    expect(data.coins).toBe(2);
    expect(data.coinGecko).toBeGreaterThan(0);
    expect(data.past).toHaveLength(365);
    expect(data.past[364].day).toBe(new Date(Date.now() - 86_400_000).toISOString().slice(0, 10));
    // Without the price service, what is known is shown.
    fake.state.pricesDown = true;
    expect((await read()).data).toEqual(data);
    await prisma.marketData.update({
      where: { key: "mood" },
      data: { fetchedAt: new Date(Date.now() - 2 * 3_600_000), startedAt: new Date(0) },
    });
    expect((await read()).data.score).toBe(data.score);
  });

  it("says so when it can't be worked out", async () => {
    expect((await read(502)).error).toContain("can't be worked out");
  });
});
