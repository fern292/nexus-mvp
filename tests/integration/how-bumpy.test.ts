import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/coins/[id]/bumps/route";
import { type BumpsAnswer, measureBumps } from "@/lib/bumps";
import { daysBefore } from "@/lib/price-moves";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async (id: string, status = 200) =>
  (await answer(GET(request("/"), { params: Promise.resolve({ id }) }), status)) as unknown as {
    data: BumpsAnswer;
    error?: string;
  };

describe("the arithmetic", () => {
  const days = daysBefore(41, Date.parse("2026-06-30T12:00:00Z"));
  const priced = (price: (i: number) => number | undefined) =>
    new Map(days.flatMap((day, i) => (price(i) === undefined ? [] : [[day, price(i)!]])));

  it("finds the best and worst day and the deepest fall", () => {
    // 100 for ten days, 150, then down to 60 in two steps, and up to 90.
    const steps = [150, 75, 60, 90];
    const found = measureBumps(
      days,
      priced((i) => (i < 10 ? 100 : (steps[i - 10] ?? 90)))
    )!;
    expect(found).toMatchObject({ days: 40, usual: 0, bigDays: 4 });
    expect(found.best).toEqual({ day: days[10], percent: 50 });
    expect(found.worst).toEqual({ day: days[11], percent: -50 });
    expect(found.fall).toMatchObject({ from: days[10], to: days[12] });
    expect(found.fall!.percent).toBeCloseTo(-60, 9);
  });

  it("takes half of all days as the usual one, up or down", () => {
    const found = measureBumps(
      days,
      priced((i) => (i % 2 === 0 ? 100 : 102))
    )!;
    expect(found.usual).toBeGreaterThan(1.9);
    expect(found.usual).toBeLessThan(2.01);
    expect(found.bigDays).toBe(0);
  });

  it("says nothing with too few days, and has no fall when it only rose", () => {
    expect(
      measureBumps(
        days,
        priced((i) => (i > 20 ? 1 : undefined))
      )
    ).toBeNull();
    expect(
      measureBumps(
        days,
        priced((i) => 1 + i)
      )!.fall
    ).toBeNull();
  });
});

describe("a coin's year", () => {
  beforeEach(() => {
    const wavy = (usd: number, by: number) => (ago: number) => usd * (1 + (ago % 2) * by);
    fake.state.prices = {
      "coingecko:bitcoin": { usd: 100, change24h: 0, daily: wavy(100, 0.01) },
      native: { usd: 10, change24h: 0, daily: wavy(10, 0.04) },
    } as typeof fake.state.prices;
  });

  it("is held against Bitcoin's", async () => {
    const { data } = await read("ethereum");
    expect(data.coin).toMatchObject({ id: "ethereum", name: "Ethereum" });
    expect(data.own?.days).toBe(365);
    expect(data.own!.usual / data.bitcoin!.usual).toBeCloseTo(4, 0);
    expect((await read("bitcoin")).data).toMatchObject({ own: { days: 365 }, bitcoin: null });
  });

  it("says so when prices or the coin aren't known", async () => {
    await read("ethereum");
    delete (fake.state.prices as Record<string, unknown>).native;
    expect((await read("ethereum")).data.own).toBeNull();
    fake.state.pricesDown = true;
    expect((await read("ethereum", 502)).error).toContain("Past prices can't be read");
    await read("not-a-coin", 404);
  });
});
