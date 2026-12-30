import { expect, it, vi } from "vitest";
import { GET as readToday } from "@/app/api/market/today/route";
import { prisma } from "@/lib/prisma";
import type { Today } from "@/lib/today";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async (): Promise<Today> =>
  (await answer(readToday(request("/api/market/today")))).data;

it("sums up the last day for anyone, with the largest first", async () => {
  const move = { famousId: "tether", contract: "native", amount: 1 };
  const ago = (hours: number) => new Date(Date.now() - hours * 60 * 60 * 1000);
  await prisma.famousMove.createMany({
    data: [
      { ...move, valueUsd: 2_000_000, createdAt: ago(1) },
      { ...move, valueUsd: -9_000_000, amount: -1, createdAt: ago(20) },
      { ...move, valueUsd: 80_000_000, createdAt: ago(30) },
    ],
  });
  const today = await read();
  expect(today.totals!.marketCap).toBeGreaterThan(0);
  expect(today.moves.map((m) => m.valueUsd)).toEqual([-9_000_000, 2_000_000]);
  expect(today.largest[0].id).toBe("bitcoin");
  const caps = today.largest.map((c) => c.marketCap!);
  expect(caps).toEqual(caps.toSorted((a, b) => b - a));
  const [rose, fell] = [today.gainers, today.losers].map((l) => l.map((c) => c.change24h!));
  expect(rose.length + fell.length).toBeGreaterThan(0);
  expect(rose).toEqual(rose.toSorted((a, b) => b - a));
  expect(fell).toEqual(fell.toSorted((a, b) => a - b));
  expect(Math.min(...rose, 1)).toBeGreaterThan(0);
  expect(Math.max(...fell, -1)).toBeLessThan(0);
});

it("does without the size of the market when that can't be read", async () => {
  fake.state.totalsDown = true;
  const today = await read();
  expect(today.totals).toBeNull();
  expect(today.largest.length).toBeGreaterThan(0);
  expect(today.moves).toEqual([]);
});
