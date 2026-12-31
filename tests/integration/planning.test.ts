import { beforeEach, describe, expect, it, vi } from "vitest";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readBuyMore } from "@/app/api/buy-more/route";
import { GET as readShare } from "@/app/api/market/bitcoin-share/route";
import { GET as readFile } from "@/app/api/market/coins/[id]/file/route";
import type { BitcoinShare } from "@/lib/bitcoin-share";
import { prisma } from "@/lib/prisma";
import { storedShare } from "@/lib/read-bitcoin-share";

setUpTestWorld();

beforeEach(() => {
  session.user = null;
});

describe("buying more", () => {
  const hold = (userId: string, contract: string, balance: string) =>
    prisma.portfolio.create({
      data: {
        ...{ userId, name: contract },
        assets: { create: { contract, balance, decimals: 0, symbol: "LINK", name: "Chainlink" } },
      },
    });

  it("knows what coins cost, and says when nobody does", async () => {
    const { id } = await createUser();
    session.user = { id, isDemo: false };
    fake.state.prices = {
      [LINK]: { usd: 10, change24h: 0 },
      native: { usd: 2000, change24h: 0 },
    };
    await hold(id, LINK, "12");
    await hold(id, "native", "1");
    await prisma.purchase.create({
      data: {
        ...{ userId: id, contract: LINK, boughtOn: new Date("2025-03-01") },
        ...{ amount: 10, paidUsd: 50 },
      },
    });
    const { data } = await answer(readBuyMore());
    expect(data).toMatchObject([
      { coin: { contract: "native" }, known: 0, averageUsd: null },
      { coin: { contract: LINK }, amount: 12, known: 10, costUsd: 50, averageUsd: 5 },
    ]);
  });

  it("shows nobody what belongs to someone else, and asks to sign in", async () => {
    const other = await createUser();
    fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
    await hold(other.id, LINK, "12");
    session.user = { id: (await createUser(LINK)).id, isDemo: false };
    expect((await answer(readBuyMore())).data).toEqual([]);
    session.user = null;
    await answer(readBuyMore(), 401);
  });
});

describe("Bitcoin's share", () => {
  const read = async (status = 200) =>
    (await answer(readShare(request("/")), status)) as unknown as {
      data: BitcoinShare;
      error?: string;
    };

  it("is worked out once an hour, for everyone", async () => {
    const prices: Record<string, unknown> = {};
    const add = (key: string, usd: number, daily: (ago: number) => number) =>
      (prices[key] = { usd, change24h: 0, daily });
    add("coingecko:bitcoin", 49300, (ago) => 49000 * (1 + Math.sin(ago) / 50));
    add("native", 1597, (ago) => (ago < 60 ? 1600 : 800) * (1 + Math.sin(ago * 1.7) / 30));
    fake.state.prices = prices as typeof fake.state.prices;
    expect(await storedShare()).toBeNull();
    const { data } = await read();
    expect(data.past).toHaveLength(365);
    expect(data.now).toBeLessThan(data.past[0].share);
    expect(data.others).toBe(1);
    expect(data.better.map((b) => b.count).slice(1)).toEqual([1, 1]);
    expect(data.ofAll).toBeGreaterThan(0);
    // Without the price service, what is known is shown.
    fake.state.pricesDown = true;
    expect((await read()).data).toEqual(data);
  });

  it("says so when it can't be worked out", async () => {
    fake.state.pricesDown = true;
    expect((await read(502)).error).toContain("can't be worked out");
  });
});

describe("a file with every price", () => {
  const ask = (id: string) =>
    readFile(request(`/api/market/coins/${id}/file`), { params: Promise.resolve({ id }) });

  it("is a spreadsheet, also without an account", async () => {
    fake.state.prices = { "coingecko:bitcoin": { usd: 50000, change24h: 0 } };
    const response = await ask("bitcoin");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Disposition")).toMatch(
      /^attachment; filename="btc-prices-\d{4}-\d\d-\d\d\.xlsx"$/
    );
    const file = new Uint8Array(await response.arrayBuffer());
    // Every spreadsheet of this kind is a ZIP file.
    expect([...file.slice(0, 2)]).toEqual([0x50, 0x4b]);
    expect(file.length).toBeGreaterThan(20_000);
  });

  it("says when there is nothing to put in it, and stops too many", async () => {
    await answer(ask("nothing-like-it"), 404);
    fake.state.prices = { "coingecko:bitcoin": { usd: 50000, change24h: 0 } };
    for (let i = 0; i < 9; i++) await answer(ask("nothing-like-it"), 404);
    await answer(ask("bitcoin"), 429);
  });
});
