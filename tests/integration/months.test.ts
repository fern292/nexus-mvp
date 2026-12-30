import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/months/route";
import { byCalendar, byYear, monthsBetween, type MonthsAnswer, together } from "@/lib/months";
import { prisma } from "@/lib/prisma";
import { storedMonths } from "@/lib/read-months";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(request("/")), status)) as unknown as { data: MonthsAnswer; error?: string };

/** The price on the first of a month, as it is kept. */
const keep = (starts: Record<string, number>) => {
  const row = { data: starts, fetchedAt: new Date(), startedAt: new Date() };
  return prisma.marketData.create({ data: { key: "bitcoin-months", ...row } });
};

describe("the arithmetic", () => {
  it("goes from one year to the next", () => {
    expect(monthsBetween("2025-11", "2026-02")).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
    ]);
  });

  it("multiplies what follows on each other", () => {
    expect(together([50, -50])).toBeCloseTo(-25);
    expect(together([])).toBe(0);
  });

  it("puts months in years, and says whether a year is over", () => {
    const past = monthsBetween("2024-12", "2026-01").map((month) => ({ month, percent: 10 }));
    const rows = byYear({ past, now: { month: "2026-02", percent: -10 } });
    expect(rows.map((r) => [r.year, r.isWhole])).toEqual([
      ["2026", false],
      ["2025", true],
      ["2024", false],
    ]);
    expect(rows[0].months.slice(0, 3)).toEqual([10, -10, null]);
    expect(rows[0].total).toBeCloseTo(-1);
  });

  it("doesn't call December over before it is", () => {
    const past = monthsBetween("2026-01", "2026-11").map((month) => ({ month, percent: 1 }));
    expect(byYear({ past, now: { month: "2026-12", percent: 1 } })[0].isWhole).toBe(false);
  });

  it("compares the same month of all years", () => {
    const month = (year: number, percent: number) => ({ month: `${year}-10`, percent });
    const calendar = byCalendar([
      month(2020, 30),
      month(2021, -4),
      month(2022, 10),
      month(2023, 2),
    ]);
    expect(calendar).toEqual([{ month: 9, up: 3, count: 4, middle: 6 }]);
  });
});

describe("the months", () => {
  it("are read once, and past ones never again", async () => {
    fake.state.prices = { "coingecko:bitcoin": { usd: 49300, change24h: 0, past: 9000 } };
    const first = (await read()).data;
    expect(first.past[0].month).toBe("2013-05");
    expect(first.past.length).toBeGreaterThan(150);
    const { data } = await prisma.marketData.findUniqueOrThrow({
      where: { key: "bitcoin-months" },
    });
    expect(Object.keys(data as object)[0]).toBe("2013-05");
    fake.state.pricesDown = true;
    expect((await read()).data.past).toEqual(first.past);
    expect((await storedMonths())?.past).toEqual(first.past);
  });

  it("go from one first day to the next", async () => {
    fake.state.pricesDown = true;
    await keep({ "2020-01": 100, "2020-02": 150, "2020-03": 75 });
    expect((await read()).data.past).toEqual([
      { month: "2020-01", percent: 50 },
      { month: "2020-02", percent: -50 },
    ]);
  });

  it("say so when there is nothing to show", async () => {
    fake.state.pricesDown = true;
    expect(await storedMonths()).toBeNull();
    expect((await read(502)).error).toMatch(/^Past prices can't be read/);
  });
});
