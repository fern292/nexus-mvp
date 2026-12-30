import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/halving/route";
import { type HalvingAnswer, HALVINGS, minedBy, nextHalving, rewardAt } from "@/lib/halving";
import { prisma } from "@/lib/prisma";
import { storedHalving } from "@/lib/read-halving";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(request("/")), status)) as unknown as { data: HalvingAnswer; error?: string };

describe("the arithmetic", () => {
  const last = Date.parse(HALVINGS[3].at);

  it("halves the reward with the block itself, not the one after", () => {
    expect([0, 209_999, 210_000, 839_999, 840_000].map(rewardAt)).toEqual([
      50, 50, 25, 6.25, 3.125,
    ]);
  });

  it("knows how many bitcoins there are", () => {
    expect(minedBy(0)).toBe(50);
    expect(minedBy(209_999)).toBe(10_500_000);
    expect(minedBy(210_000)).toBe(10_500_025);
    expect(minedBy(839_999)).toBe(19_687_500);
  });

  it("goes by how fast blocks came since the last one", () => {
    const at = last + 100_000 * 590 * 1000;
    const next = nextHalving({ height: 940_000, at });
    expect(next).toMatchObject({ height: 1_050_000, reward: 1.5625, blocksLeft: 110_000 });
    expect(next.secondsPerBlock).toBeCloseTo(590, 6);
    expect(next.expectedAt).toBeCloseTo(at + 110_000 * 590 * 1000, -1);
  });

  it("goes by ten minutes right after one, and when the pace can't be true", () => {
    expect(nextHalving({ height: 840_000, at: last }).secondsPerBlock).toBe(600);
    expect(nextHalving({ height: 840_000, at: last }).blocksLeft).toBe(210_000);
    expect(nextHalving({ height: 940_000, at: last + 1000 }).secondsPerBlock).toBe(600);
  });
});

describe("the page", () => {
  it("counts down, with the prices after earlier ones", async () => {
    fake.state.prices = { "coingecko:bitcoin": { usd: 49300, change24h: 0, past: 9000 } };
    expect(await storedHalving()).toBeNull();
    const { data } = await read();
    expect(data).toMatchObject({ reward: 3.125, tip: { height: 982350 } });
    expect(data.next.blocksLeft).toBe(67_650);
    expect(data.past.map((p) => p.day)).toEqual([
      "2024-04-20",
      "2020-05-11",
      "2016-07-09",
      "2012-11-28",
    ]);
    expect(data.past[0]).toMatchObject({ price: 9000, yearLater: 9000, reward: 3.125 });
    expect(data.past[3]).toMatchObject({ price: null, yearLater: 9000, reward: 25 });
    expect(await storedHalving()).toEqual(data);
  });

  it("keeps counting from an older block when the network can't be read", async () => {
    fake.state.unreachable.add("bitcoin");
    expect((await read(502)).error).toContain("can't be read");
    fake.state.unreachable.delete("bitcoin");
    // Nobody asks again within a minute.
    await prisma.marketData.deleteMany();
    const { data } = await read();
    fake.state.unreachable.add("bitcoin");
    const old = new Date(Date.now() - 3_600_000);
    await prisma.marketData.updateMany({ data: { fetchedAt: old, startedAt: old } });
    expect((await read()).data.tip).toEqual(data.tip);
  });
});
