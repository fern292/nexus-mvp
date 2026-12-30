import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/timing/route";
import {
  averagePlace,
  daysOf,
  placeOf,
  rangeOf,
  thirdOf,
  type TimingAnswer,
} from "@/lib/buy-timing";
import { prisma } from "@/lib/prisma";
import { answer } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(), status)) as unknown as { data: TimingAnswer; error?: string };

describe("the arithmetic", () => {
  it("lists the days of a year, and of this one only up to today", () => {
    expect(daysOf("2024", "2026-12-30")).toHaveLength(366);
    expect(daysOf("2026", "2026-01-02")).toEqual(["2026-01-01", "2026-01-02"]);
  });

  it("finds the range of a year, unless little is known or nothing moved", () => {
    const year = Array.from({ length: 40 }, (_, i) => 10 + i);
    expect(rangeOf(year)).toEqual({ low: 10, high: 49 });
    expect(rangeOf(year.slice(0, 29))).toBeNull();
    expect(rangeOf(year.map((n) => 1 + n / 1000))).toBe("still");
  });

  it("places a price, also one just outside of the range", () => {
    const place = (price: number) => placeOf({ price, low: 100, high: 200 });
    expect([90, 100, 150, 200, 210].map(place)).toEqual([0, 0, 50, 100, 100]);
    expect([0, 50, 100].map(thirdOf)).toEqual(["low", "middle", "high"]);
    expect(averagePlace([])).toBeNull();
  });
});

describe("someone's purchases", () => {
  let userId = "";
  beforeEach(async () => {
    userId = (await createUser()).id;
    session.user = { id: userId, isDemo: false };
    // From 40 dollars down to 4 and up again, over and over.
    const daily = (ago: number) => 4 + Math.abs((ago % 73) - 36);
    fake.state.prices = {
      [LINK]: { usd: 10, change24h: 0, daily },
      [UNI]: { usd: 4, change24h: 0, daily: () => 0 },
      [USDC]: { usd: 1, change24h: 0, past: 1 },
    };
  });

  const buy = (contract: string, amount: number, paidUsd: number, more = {}) => ({
    userId,
    contract,
    kind: "BUY" as const,
    boughtOn: new Date("2024-06-01"),
    amount,
    paidUsd,
    ...more,
  });

  it("puts each between the lowest and highest price of its year", async () => {
    await prisma.purchase.createMany({
      data: [
        buy(LINK, 10, 40),
        buy(LINK, 10, 400, { boughtOn: new Date("2025-03-01") }),
        // None of these were bought at a time someone chose.
        buy(LINK, 1, 10, { isReward: true }),
        buy(LINK, 1, 0),
        buy(LINK, 1, 10, { kind: "SELL" }),
        // One that hardly moves, and one without past prices.
        buy(USDC, 100, 100),
        buy(UNI, 1, 5),
      ],
    });
    const { data } = await read();
    expect(data.leftOut).toBe(1);
    expect(data.buys).toMatchObject([
      { coin: { contract: LINK }, day: "2025-03-01", price: 40, low: 4, high: 40 },
      { coin: { contract: LINK }, day: "2024-06-01", price: 4, low: 4, high: 40 },
    ]);
    expect(data.buys.map(placeOf)).toEqual([100, 0]);
    // The one of $400 counts ten times as much as the one of $40.
    expect(averagePlace(data.buys)).toBeCloseTo(90.9, 1);
  });

  it("has nothing to say without purchases, and says so when prices are away", async () => {
    expect((await read()).data).toEqual({ buys: [], leftOut: 0 });
    await prisma.purchase.create({ data: buy(LINK, 1, 10) });
    fake.state.pricesDown = true;
    expect((await read(502)).error).toContain("Past prices");
  });
});
