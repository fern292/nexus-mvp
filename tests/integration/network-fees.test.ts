import { expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/fees/route";
import { GET as readMarket } from "@/app/api/market/route";
import type { NetworkFees } from "@/lib/fee-list";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async () => {
  const { data } = (await answer(GET(request("/api/market/fees")))) as unknown as NetworkFees;
  return { data, of: (name: string) => data.find((f) => f.name === name)! };
};
/** As if it had been read that long ago. */
async function age(minutes: number) {
  const at = new Date(Date.now() - minutes * 60_000);
  const row = await prisma.marketData.findUniqueOrThrow({ where: { key: "network-fees" } });
  const costs = row.data as Record<string, { readAt: number }>;
  for (const cost of Object.values(costs)) cost.readAt = at.getTime();
  await prisma.marketData.update({
    where: { key: "network-fees" },
    data: { data: costs, fetchedAt: at, startedAt: at },
  });
}

it("says what sending costs on each network, in its own coin", async () => {
  await answer(readMarket(request("/api/market")));
  const { data, of } = await read();
  expect(data).toHaveLength(9);
  // One gwei for each of 21,000 and 65,000 units, with the tip in the middle of what others paid.
  expect(of("Ethereum")).toMatchObject({ symbol: "ETH", price: 1600, hasTokens: true });
  expect(of("Ethereum").coin).toBeCloseTo(0.000021, 12);
  expect(of("Ethereum").token).toBeCloseTo(0.000065, 12);
  // Base adds what writing on Ethereum costs, and Arbitrum counts it as more gas.
  expect(of("Base").coin).toBeCloseTo(0.00000021 + 1e-9, 15);
  expect(of("Arbitrum").coin).toBeCloseTo(0.00000022, 15);
  expect(of("Arbitrum").token).toBeCloseTo(0.00000066, 15);
  expect(of("Bitcoin")).toMatchObject({ symbol: "BTC", token: null, hasTokens: false });
  expect(of("Bitcoin").coin).toBeCloseTo(0.00000564, 12);
  expect(of("Solana").coin).toBe(0.000005);
  // The cheapest first, and what has no known price last.
  const known = data.filter((f) => f.price !== null).map((f) => f.coin! * f.price!);
  expect(known.length).toBeGreaterThan(2);
  expect(known).toEqual(known.toSorted((a, b) => a - b));
  expect(data.slice(0, known.length).every((f) => f.price !== null)).toBe(true);
});

it("keeps what a silent network said before, but not for long", async () => {
  await read();
  fake.state.unreachable.add("bitcoin");
  await age(10);
  expect((await read()).of("Bitcoin").coin).toBeCloseTo(0.00000564, 12);
  await age(70);
  const { of } = await read();
  expect(of("Bitcoin").coin).toBeNull();
  expect(of("Ethereum").coin).toBeCloseTo(0.000021, 12);
});
