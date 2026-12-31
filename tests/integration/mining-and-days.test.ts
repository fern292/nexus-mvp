import { describe, expect, it, vi } from "vitest";
import { GET as getMining } from "@/app/api/market/mining/route";
import { GET as getDay } from "@/app/api/market/on-this-day/route";
import type { MiningNow } from "@/lib/mining";
import type { DayAnswer } from "@/lib/on-this-day";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const BITCOIN = "coingecko:bitcoin";

describe("GET /api/market/mining", () => {
  const read = async (status = 200) =>
    (await answer(getMining(request("/")), status)) as unknown as { data: MiningNow };

  it("says how hard it is and what a block brings, and goes on when the network is silent", async () => {
    fake.state.prices = { [BITCOIN]: { usd: 50_000, change24h: 0 } };
    const now = { difficulty: 126670117964737.3, reward: 3.125, priceUsd: 50_000 };
    expect((await read()).data).toEqual(now);
    await prisma.marketData.update({
      where: { key: "mining" },
      data: { fetchedAt: new Date(0), startedAt: new Date(0) },
    });
    fake.state.unreachable.add("bitcoin");
    expect((await read()).data).toEqual(now);
  });

  it("says so when nothing is known", async () => {
    fake.state.prices = { [BITCOIN]: { usd: 50_000, change24h: 0 } };
    fake.state.unreachable.add("bitcoin");
    await read(502);
  });
});

describe("GET /api/market/on-this-day", () => {
  const read = async (day: string, status = 200) =>
    (await answer(getDay(request(`/?day=${day}`)), status)) as unknown as { data: DayAnswer };

  it("has the price in every year, the latest first", async () => {
    fake.state.prices = { [BITCOIN]: { usd: 50_000, change24h: 0, past: 9_000 } };
    const { data } = await read("02-29");
    expect(data).toMatchObject({ day: "02-29", nowUsd: 50_000 });
    expect(data.years.slice(-3)).toEqual([
      { day: "2024-02-29", usd: 9_000 },
      { day: "2020-02-29", usd: 9_000 },
      { day: "2016-02-29", usd: 9_000 },
    ]);
  });

  it("only takes a day of the year", async () => {
    for (const day of ["", "02-30", "2024-01-01", "x"]) await read(day, 400);
  });
});
