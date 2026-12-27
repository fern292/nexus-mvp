import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, DEMO_ADDRESS, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { POST as watchPrice } from "@/app/api/alerts/route";
import { POST as bringIn } from "@/app/api/market/import/route";
import { DELETE as takeOut, GET as listPicks, PUT as watch } from "@/app/api/market/picks/route";
import { GET as list } from "@/app/api/market/route";
import { GET as listTrends } from "@/app/api/market/trends/route";
import { POST as addToken } from "@/app/api/portfolios/[id]/tokens/route";
import { GET as search } from "@/app/api/tokens/route";
import { createDemoUser } from "@/lib/demo-user";
import { forgetMarket } from "@/lib/market-data";

setUpTestWorld();

const MASK = "0x69af81e73a73b40adf4f3d4223cd9b1ece623074";
const BONK = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
const UNLISTED = "0x9999999999999999999999999999999999999999";
const FRIEND = "0x4444444444444444444444444444444444444444";

const request = (path: string, body?: unknown) =>
  new NextRequest(`https://nexus.test${path}`, {
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });
async function answer(response: Promise<Response>, status = 200) {
  const res = await response;
  const json = await res.json();
  expect(res.status, JSON.stringify(json)).toBe(status);
  return json;
}
const importIt = (address: string, status = 201) =>
  answer(bringIn(request("/", { address })), status);
const picks = async () => (await answer(listPicks())).data;

/** Make what is stored old enough to be fetched again. */
async function age(minutes: number) {
  const then = new Date(Date.now() - minutes * 60_000);
  await prisma.marketData.update({
    where: { key: "coins" },
    data: { fetchedAt: then, startedAt: then },
  });
  forgetMarket();
}

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
});

describe("the list", () => {
  it("has the thousand largest, under the keys the rest of Nexus uses", async () => {
    const { data } = await answer(list());
    expect(data).toHaveLength(1000);
    const key = (id: string) => data.find((c: { id: string }) => c.id === id).contract;
    expect([key("bitcoin"), key("ethereum"), key("chainlink"), key("kaspa")]).toEqual([
      "coingecko:bitcoin",
      "native",
      LINK,
      "coingecko:kaspa",
    ]);
    expect(data[0]).toMatchObject({ symbol: "BTC", price: 49300, rank: 1, change7d: 4.5 });
    expect(data[0]).not.toHaveProperty("image");
  });

  it("is fetched once for everyone, and again after five minutes", async () => {
    await Promise.all([answer(list()), answer(list()), answer(list())]);
    expect(fake.state.marketCalls).toBe(6); // four pages, the totals and the addresses
    await answer(list());
    expect(fake.state.marketCalls).toBe(6);
    await age(6);
    await answer(list());
    expect(fake.state.marketCalls).toBe(11);
  });

  it("stays when the service is down, and says how old it is", async () => {
    await answer(list());
    await age(30);
    fake.state.marketDown = true;
    const { data, fetchedAt } = await answer(list());
    expect(data).toHaveLength(1000);
    expect(fetchedAt).toBeLessThan(Date.now() - 29 * 60_000);
    // And it isn't asked again right away.
    const calls = fake.state.marketCalls;
    await answer(list());
    expect(fake.state.marketCalls).toBe(calls);
  });

  it("comes with the whole market's size, which stays when only that fails", async () => {
    const totals = { marketCap: 1.8e12, marketCapChange24h: -1.9, bitcoin: 55.5, mood: 18 };
    expect((await answer(list())).totals).toMatchObject(totals);
    await age(6);
    fake.state.totalsDown = true;
    const later = await answer(list());
    expect(later.fetchedAt).toBeGreaterThan(Date.now() - 60_000);
    expect(later.totals).toMatchObject(totals);
  });

  it("asks for a missing size again by itself, a minute later", async () => {
    fake.state.totalsDown = true;
    expect((await answer(list())).totals).toBeNull();
    fake.state.totalsDown = false;
    const calls = fake.state.marketCalls;
    expect((await answer(list())).totals).toBeNull();
    expect(fake.state.marketCalls).toBe(calls);
    await prisma.marketData.update({
      where: { key: "totals" },
      data: { startedAt: new Date(Date.now() - 61_000) },
    });
    expect((await answer(list())).totals).toMatchObject({ marketCap: 1.8e12 });
    expect(fake.state.marketCalls).toBe(calls + 1);
    expect((await answer(list())).totals).toMatchObject({ marketCap: 1.8e12 });
    expect(fake.state.marketCalls).toBe(calls + 1);
  });

  it("has a small line for each coin with a whole week behind it", async () => {
    expect((await answer(listTrends())).data).toEqual({});
    await answer(list());
    const { data } = await answer(listTrends());
    expect(data.bitcoin).toHaveLength(28);
    expect(data.bitcoin[0]).toBe(44370);
    expect(data.bitcoin[27]).toBeGreaterThan(49000);
    expect(data["filler-2"]).toBeUndefined();
    expect(Object.keys(data)).toHaveLength(999);
  });

  it("asks people to wait when there never was one", async () => {
    fake.state.marketDown = true;
    expect((await answer(list(), 502)).error).toContain("Try again");
  });
});

describe("watching", () => {
  it("puts a coin on someone's own list and takes it off", async () => {
    await answer(list());
    const set = (contract: string, isWatched: boolean, status = 200) =>
      answer(watch(request("/", { contract, isWatched })), status);
    await set("coingecko:kaspa", true);
    await set("coingecko:kaspa", true);
    expect(await picks()).toMatchObject([{ contract: "coingecko:kaspa", isWatched: true }]);

    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    expect(await picks()).toEqual([]);
    session.user = { id: user.id, isDemo: false };
    await set("coingecko:kaspa", false);
    expect(await picks()).toEqual([]);
    await set("coingecko:nothing", true, 404);
  });
});

describe("importing", () => {
  it("finds a coin by its address on any network, and keeps its numbers fresh", async () => {
    await answer(list());
    expect((await importIt(` ${BONK} `)).data).toMatchObject({ name: "Bonk", wasThere: false });
    await importIt(MASK.toUpperCase().replace("0X", "0x"));
    const names = async () => (await picks()).map((p: { coin: { name: string } }) => p.coin.name);
    expect(await names()).toEqual(["Mask Network", "Bonk"]);
    expect((await picks())[0]).toMatchObject({ contract: MASK, coin: { price: 2, change1h: 1 } });

    await age(6);
    expect((await answer(list())).data).toHaveLength(1000);
    expect(await names()).toEqual(["Mask Network", "Bonk"]);

    await answer(takeOut(request(`/?contract=${MASK}`)));
    expect(await names()).toEqual(["Bonk"]);
  });

  it("says so when the coin is already there, isn't one, or can't be looked up", async () => {
    await answer(list());
    expect((await importIt(LINK)).data).toMatchObject({ name: "Chainlink", wasThere: true });
    expect(await picks()).toEqual([]);
    await importIt(FRIEND, 404);
    await importIt("LINK", 400);
    fake.state.marketDown = true;
    await importIt(BONK, 502);
  });

  it("reads a token nobody lists from Ethereum, and warns about a borrowed name", async () => {
    fake.state.tokenInfo = {
      [UNLISTED]: { symbol: "LINK", name: "ChainLink Token", decimals: 18 },
    };
    fake.state.prices = { [UNLISTED]: { usd: 0.5, change24h: 3 } };
    expect((await importIt(UNLISTED)).data).toMatchObject({
      isUnlisted: true,
      looksLike: "Chainlink",
    });
    expect(await picks()).toMatchObject([{ coin: { price: 0.5, change24h: 3, marketCap: null } }]);
  });
});

describe("from the market to the rest of Nexus", () => {
  const add = (portfolioId: string, contract: string) =>
    answer(
      addToken(request("/", { contract, amount: "100" }), {
        params: Promise.resolve({ id: portfolioId }),
      }),
      201
    );

  it("puts any coin in a portfolio, or an alert on it", async () => {
    await prisma.portfolio.update({ where: { id: user.portfolioId }, data: { isSynced: false } });
    fake.state.prices = { "coingecko:kaspa": { usd: 0.02, change24h: 1 } };
    await answer(list());
    await importIt(BONK);
    await add(user.portfolioId, "coingecko:kaspa");
    await add(user.portfolioId, "coingecko:bonk");
    const kaspa = await prisma.asset.findFirstOrThrow({ where: { symbol: "KAS" } });
    expect(kaspa).toMatchObject({ name: "Kaspa", priceUsd: 0.02, valueUsd: 2 });
    const alert = { type: "PRICE_ABOVE", contract: "coingecko:kaspa", threshold: "1" };
    await answer(watchPrice(request("/", alert)), 201);
    const { data } = await answer(search(request("/?q=kas")));
    expect(data[0]).toMatchObject({ contract: "coingecko:kaspa", listed: true });
  });

  it("does the same in the demo, with a limit on how much is looked up", async () => {
    const { id } = await createDemoUser(DEMO_ADDRESS);
    session.user = { id, isDemo: true };
    fake.state.prices = { "coingecko:kaspa": { usd: 0.02, change24h: 1 } };
    await answer(list());
    const { id: typed } = await prisma.portfolio.findFirstOrThrow({
      where: { userId: id, isSynced: false },
    });
    await add(typed, "coingecko:kaspa");
    const kaspa = await prisma.asset.findFirstOrThrow({ where: { symbol: "KAS" } });
    expect(kaspa.priceUsd).toBe(0.02);
    await importIt(BONK);
    for (let i = 0; i < 9; i++) await importIt(FRIEND, 404);
    await importIt(FRIEND, 429);
  });
});
