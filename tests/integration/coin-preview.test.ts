import { readFile, writeFile } from "node:fs/promises";
import { beforeEach, expect, it, vi } from "vitest";
import { chartShape } from "@/lib/coin-preview";
import type { MarketCoin } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

const logo = vi.hoisted(() => ({ type: "image/png", bytes: null as null | ArrayBuffer }));
vi.mock("next-auth", () => ({ getServerSession: async () => null }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/logos", () => ({ readLogo: async () => logo.bytes && logo }));

import { GET } from "@/app/api/market/coins/[id]/preview/route";

setUpTestWorld();

const coin = (id: string, more: Partial<MarketCoin> = {}): MarketCoin => ({
  id,
  contract: `coingecko:${id}`,
  symbol: id.slice(0, 3).toUpperCase(),
  name: id[0].toUpperCase() + id.slice(1),
  image: "https://coin-images.coingecko.com/x.png",
  isTop: true,
  rank: 1,
  price: 50_100,
  marketCap: null,
  volume24h: null,
  supply: null,
  change1h: null,
  change24h: null,
  change7d: null,
  ...more,
});
const ask = (id: string, query = "") =>
  GET(request(`/${query}`), { params: Promise.resolve({ id }) });

/** Its width and height, which a PNG begins with. */
async function look(id: string, query?: string) {
  const res = await ask(id, query);
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toBe("image/png");
  const bytes = Buffer.from(await res.arrayBuffer());
  if (process.env.PICTURES)
    await writeFile(`${process.env.PICTURES}/${id}${query ? "-es" : ""}.png`, bytes);
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

beforeEach(async () => {
  fake.state.prices["coingecko:bitcoin"] = { usd: 50_100, change24h: 1 };
  logo.type = "image/png";
  logo.bytes = new Uint8Array(await readFile("public/icons/icon-192.png")).buffer;
  const data = [
    coin("bitcoin"),
    coin("a-very-long-name", {
      name: "Artificial Superintelligence Alliance ő",
      symbol: "LONGSYMBOL",
      price: 0.00001234,
    }),
    coin("someones-own", { isTop: false }),
  ];
  await prisma.marketData.create({
    data: { key: "coins", data: data as object[], fetchedAt: new Date(), startedAt: new Date() },
  });
});

it("draws a coin as large as other sites want it, also without a chart or a logo", async () => {
  expect(await look("bitcoin")).toEqual([1200, 630]);
  expect(await look("bitcoin", "?lang=es")).toEqual([1200, 630]);
  logo.type = "image/webp";
  expect(await look("a-very-long-name")).toEqual([1200, 630]);
  logo.bytes = null;
  expect(await look("bitcoin", "?lang=nonsense")).toEqual([1200, 630]);
});

it("has none for a coin that isn't on the list", async () => {
  await answer(ask("someones-own"), 404);
  await answer(ask("no-such-coin"), 404);
});

it("fits any prices in the chart", () => {
  expect(chartShape([5])).toBeNull();
  const heights = (prices: number[]) =>
    [...chartShape(prices)!.line.matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]));
  const [low, high] = heights([1, 2]);
  expect(low).toBeGreaterThan(high);
  expect(high).toBeGreaterThan(0);
  expect(new Set(heights([3, 3, 3])).size).toBe(1);
});
