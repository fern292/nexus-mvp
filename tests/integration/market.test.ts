import { NextRequest } from "next/server";
import { strFromU8, unzipSync } from "fflate";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, DEMO_ADDRESS, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as listAssets } from "@/app/api/assets/route";
import { GET as download } from "@/app/api/export/route";
import { GET as readSummary } from "@/app/api/dashboard/summary/route";
import { POST as watchPrice } from "@/app/api/alerts/route";
import { POST as bringIn } from "@/app/api/market/import/route";
import { DELETE as takeOut, GET as listPicks, PUT as watch } from "@/app/api/market/picks/route";
import { GET as readMembers } from "@/app/api/market/categories/[id]/route";
import { GET as readDetails } from "@/app/api/market/coins/[id]/details/route";
import { GET as readHistory } from "@/app/api/market/coins/[id]/history/route";
import { GET as readSafety } from "@/app/api/market/coins/[id]/safety/route";
import { GET as readPrice } from "@/app/api/market/coins/[id]/price/route";
import { GET as readCoin } from "@/app/api/market/coins/[id]/route";
import { GET as listRoute } from "@/app/api/market/route";
import { GET as listTrends } from "@/app/api/market/trends/route";
import { DELETE as forget, PUT as change } from "@/app/api/purchases/[id]/route";
import { POST as bringTrades } from "@/app/api/purchases/import/route";
import { DELETE as takeBack, GET as listTrades, POST as buy } from "@/app/api/purchases/route";
import { POST as match } from "@/app/api/purchases/match/route";
import {
  DELETE as dropToken,
  PUT as setAmount,
} from "@/app/api/portfolios/[id]/tokens/[tokenId]/route";
import { POST as addToken } from "@/app/api/portfolios/[id]/tokens/route";
import { GET as compare } from "@/app/api/compare/route";
import { GET as readTaxes } from "@/app/api/tax-report/route";
import { GET as search } from "@/app/api/tokens/route";
import { refreshOneCategory } from "@/lib/category-coins";
import { createDemoUser } from "@/lib/demo-user";
import { KEPT_CATEGORIES } from "@/lib/market-categories";
import { forgetMarket } from "@/lib/market-data";
import { readTradeFile } from "@/lib/trade-files";

setUpTestWorld();

const list = () => listRoute(request("/api/market"));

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
async function age(minutes: number, key = "coins") {
  const then = new Date(Date.now() - minutes * 60_000);
  await prisma.marketData.update({
    where: { key },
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
  it("has the thousand largest, under the keys the rest of Folioheron uses", async () => {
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
    expect(fake.state.marketCalls).toBe(10); // the totals wait, or the service would refuse them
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

  it("asks for the size on its own, a minute after the coins", async () => {
    await answer(list());
    await age(6, "totals");
    const calls = fake.state.marketCalls;
    await answer(list());
    expect(fake.state.marketCalls).toBe(calls); // too soon after the coins
    await age(2);
    await answer(list());
    expect(fake.state.marketCalls).toBe(calls + 1);
    await answer(list());
    expect(fake.state.marketCalls).toBe(calls + 1);
    // When that fails, the old ones stay and it isn't asked again right away.
    await age(6, "totals");
    fake.state.totalsDown = true;
    const { totals } = await answer(list());
    expect(totals).toMatchObject({ marketCap: 1.8e12 });
    const after = fake.state.marketCalls;
    await answer(list());
    expect(fake.state.marketCalls).toBe(after);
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
    expect((await answer(listTrends(request("/")))).data).toEqual({});
    await answer(list());
    const { data } = await answer(listTrends(request("/")));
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

describe("a coin's own page", () => {
  type Route = typeof readCoin;
  const read = (route: Route, id: string, status = 200, query = "") =>
    answer(route(request(`/${query}`), { params: Promise.resolve({ id }) }), status);

  it("opens by CoinGecko's name or by contract, with what someone has of it", async () => {
    const { data } = await read(readCoin, "chainlink");
    expect(data).toMatchObject({ coin: { name: "Chainlink", contract: LINK }, held: null });
    expect((await read(readCoin, LINK)).data.coin.id).toBe("chainlink");
    await prisma.portfolio.update({ where: { id: user.portfolioId }, data: { isSynced: false } });
    await answer(
      addToken(request("/", { contract: LINK, amount: "2.5" }), {
        params: Promise.resolve({ id: user.portfolioId }),
      }),
      201
    );
    expect((await read(readCoin, "chainlink")).data.held).toEqual({
      amount: 2.5,
      valueUsd: 20,
      lent: [],
      places: ["My portfolio"],
      typed: [{ id: user.portfolioId, name: "My portfolio", amount: 2.5 }],
    });
    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    expect((await read(readCoin, "chainlink")).data.held).toBeNull();
    expect((await read(readCoin, "nothing", 404)).error).toContain("isn't on the list");
  });

  it("says what the coin is, in words only and with safe links, asked once a day", async () => {
    await answer(list());
    const calls = fake.state.marketCalls;
    const { data } = await read(readDetails, "chainlink");
    expect(data.about).toEqual(["Chainlink is money & more.", "A second paragraph."]);
    expect(data.links).toEqual([
      { label: "Website", url: "https://coin.example/" },
      { label: "Explorer", url: "https://explorer.example/" },
      { label: "X", url: "https://x.com/coin" },
    ]);
    expect(data).toMatchObject({
      categories: ["Layer 1 (L1)"],
      contracts: [{ network: "Ethereum", address: LINK }],
      high: { price: 16 },
      maxSupply: "none",
    });
    await read(readDetails, "chainlink");
    expect(fake.state.marketCalls).toBe(calls + 1);

    fake.state.marketDown = true;
    expect((await read(readDetails, "chainlink")).data.about).toHaveLength(2);
    expect((await read(readDetails, "bitcoin")).data).toBeNull();
  });

  it("looks for signs of a scam, by the coin's contract and once a day", async () => {
    await answer(list());
    fake.state.safetyDown = true;
    expect((await read(readSafety, "chainlink")).data).toEqual({ state: "later" });
    expect((await read(readSafety, "bitcoin")).data).toEqual({ state: "none" });

    fake.state.safetyDown = false;
    await prisma.marketData.deleteMany({ where: { key: { startsWith: "safety:" } } });
    fake.state.safety[LINK] = { is_open_source: "1", is_honeypot: "1", buy_tax: "0.12" };
    const { data } = await read(readSafety, "chainlink");
    expect(data).toEqual({
      state: "checked",
      safety: {
        level: "danger",
        network: "Ethereum",
        signs: [{ id: "cannot-sell" }, { id: "buy-fee", percent: 12 }],
      },
    });
    const calls = fake.state.safetyCalls;
    await read(readSafety, LINK);
    expect(fake.state.safetyCalls).toBe(calls);
  });

  it("doesn't call a coin safe that nobody checked", async () => {
    fake.state.tokenInfo = { [UNLISTED]: { symbol: "NEW", name: "New Token", decimals: 18 } };
    await answer(list());
    await importIt(UNLISTED);
    expect((await read(readSafety, UNLISTED)).data).toEqual({ state: "unknown" });
  });

  it("draws the price until now, and says so when it can't", async () => {
    fake.state.prices = { "coingecko:chainlink": { usd: 7.9, change24h: 1 } };
    const { range, points } = await read(readHistory, "chainlink", 200, "?range=1M");
    expect(range).toBe("1M");
    expect(points.length).toBeGreaterThan(20);
    expect(points[points.length - 1].usd).toBe(8);
    expect((await read(readHistory, "kaspa")).points).toEqual([]);
    fake.state.pricesDown = true;
    await read(readHistory, "bitcoin", 502);
  });

  it("works for a token only Ethereum knows, for whoever added it", async () => {
    fake.state.tokenInfo = { [UNLISTED]: { symbol: "NEW", name: "New Token", decimals: 18 } };
    await answer(list());
    await importIt(UNLISTED);
    expect((await read(readCoin, UNLISTED)).data.coin).toMatchObject({ name: "New Token" });
    expect((await read(readDetails, UNLISTED)).data).toBeNull();
    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    await read(readCoin, UNLISTED, 404);
  });
});

describe("purchases", () => {
  const own = (id: string) => ({ params: Promise.resolve({ id }) });
  const coin = async (id = "chainlink", status = 200) =>
    (await answer(readCoin(request("/"), own(id)), status)).data;
  const first = { contract: LINK, boughtOn: "2024-02-29", amount: "1,000.5", paidUsd: "$2,001" };

  it("are kept for whoever wrote them down, and can be changed and deleted", async () => {
    const { id } = (await answer(buy(request("/", first)), 201)).data;
    await answer(buy(request("/", { ...first, boughtOn: "2025-01-01", paidUsd: "0" })), 201);
    expect((await coin()).purchases).toMatchObject([
      { boughtOn: "2025-01-01", paidUsd: 0 },
      { id, boughtOn: "2024-02-29", amount: 1000.5, paidUsd: 2001 },
    ]);

    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    expect((await coin()).purchases).toEqual([]);
    await answer(change(request("/", first), own(id)), 404);
    await answer(forget(request("/"), own(id)), 404);

    session.user = { id: user.id, isDemo: false };
    await answer(change(request("/", { ...first, amount: 7 }), own(id)));
    expect((await coin()).purchases[1]).toMatchObject({ id, amount: 7 });
    await answer(forget(request("/"), own(id)));
    expect((await coin()).purchases).toHaveLength(1);
  });

  it("add up for a portfolio, each place with its part of the coins", async () => {
    const typed = await prisma.portfolio.create({ data: { userId: user.id, name: "By hand" } });
    const chainlink = { contract: LINK, symbol: "LINK", name: "Chainlink", decimals: 0 };
    const price = { priceUsd: 8, priceUpdatedAt: new Date() };
    await prisma.asset.createMany({
      data: [
        { ...chainlink, ...price, walletId: user.walletId, balance: "30" },
        { ...chainlink, ...price, portfolioId: typed.id, balance: "10" },
        { ...price, contract: UNLISTED, name: "New", walletId: user.walletId, balance: "5" },
      ],
    });
    const summary = async (query = "") => (await answer(readSummary(request(`/${query}`)))).gain;
    expect(await summary()).toBeNull();
    // Twenty of the forty were bought for $5 each, and nobody knows about the others.
    await answer(buy(request("/", { ...first, amount: "20", paidUsd: "100" })), 201);
    const gain = { gainPercent: 60, coins: 1 };
    expect(await summary()).toEqual({ costUsd: 100, gainUsd: 60, ...gain });
    expect(await summary(`?portfolioId=${typed.id}`)).toEqual({
      costUsd: 25,
      gainUsd: 15,
      ...gain,
    });
    // Ten were sold for $9 each, which leaves ten that cost $5.
    const sale = { ...first, kind: "SELL", boughtOn: "2025-01-01", amount: "10", paidUsd: "90" };
    await answer(buy(request("/", sale)), 201);
    const after = await answer(readSummary(request("/")));
    expect(after).toMatchObject({ takenUsd: 40, gain: { costUsd: 50, gainUsd: 30 } });
    expect((await answer(readSummary(request(`/?portfolioId=${typed.id}`)))).takenUsd).toBeNull();
    await prisma.purchase.deleteMany({ where: { kind: "SELL" } });
    // One line for all forty, which says where they are, and one for the other coin.
    const { data, pagination } = await answer(listAssets(request("/?sort=name&order=asc")));
    expect(pagination.total).toBe(2);
    const held = data.find((a: { contract: string }) => a.contract === LINK);
    expect(held).toMatchObject({ balance: "40", gain: { gainUsd: 60 } });
    expect(held.places.map((p: { balance: string }) => p.balance)).toEqual(["30", "10"]);
    const part = await answer(listAssets(request(`/?walletId=${user.walletId}`)));
    const inWallet = part.data.find((a: { contract: string }) => a.contract === LINK);
    expect(inWallet).toMatchObject({ balance: "30", gain: { gainUsd: 45 } });
    expect(inWallet.places).toHaveLength(1);
  });

  it("have to make sense", async () => {
    const wrong = [
      { boughtOn: "2023-02-29" },
      { boughtOn: "2999-01-01" },
      { boughtOn: "1999-01-01" },
      { boughtOn: undefined },
      { amount: "0" },
      { amount: "a lot" },
      { amount: "1e5" },
      { paidUsd: "-5" },
      { paidUsd: "" },
    ];
    for (const part of wrong) await answer(buy(request("/", { ...first, ...part })), 400);
    await answer(buy(request("/", { ...first, contract: "coingecko:nothing" })), 404);
    expect(await prisma.purchase.count()).toBe(0);
  });

  describe("of coins kept by hand", () => {
    let portfolioId: string;
    const amount = async () => (await coin()).held?.amount ?? 0;
    const trade = (more = {}, status = 201) =>
      answer(
        buy(request("/", { ...first, amount: "10", paidUsd: "50", portfolioId, ...more })),
        status
      ).then((json) => json.data?.id);
    const put = (more = {}, status = 201) =>
      answer(
        addToken(request("/", { contract: LINK, amount: "10", ...more }), own(portfolioId)),
        status
      );
    beforeEach(async () => {
      const data = { userId: user.id, name: "By hand" };
      ({ id: portfolioId } = await prisma.portfolio.create({ data }));
    });

    it("change how much there is, also when they are changed or deleted", async () => {
      const id = await trade();
      expect(await amount()).toBe(10);
      const second = await trade({ amount: "0.123456789", paidUsd: "1" });
      expect(await amount()).toBe(10.123456789);
      const sale = await trade({ kind: "SELL", amount: "4" });
      expect(await amount()).toBe(6.123456789);
      const edit = (amount: string, status = 200) =>
        answer(change(request("/", { ...first, amount }), own(id)), status);
      await edit("12");
      expect(await amount()).toBe(8.123456789);
      // Some of it was sold, so it can't have been this little.
      await edit("3", 400);
      await answer(forget(request("/"), own(id)), 400);
      expect(await amount()).toBe(8.123456789);
      await answer(forget(request("/"), own(sale)));
      await answer(forget(request("/"), own(id)));
      await answer(forget(request("/"), own(second)));
      expect((await coin()).held).toBeNull();
      // It is still known, at nothing, and can be added again.
      await put();
      expect(await amount()).toBe(10);
    });

    it("can't sell more than there is", async () => {
      await trade({ kind: "SELL" }, 400);
      await trade();
      await trade({ kind: "SELL", amount: "10.5" }, 400);
      await trade({ kind: "SELL", amount: "10" });
      expect((await coin()).held).toBeNull();
      expect(await prisma.purchase.count()).toBe(2);
    });

    it("leave the amount alone when they are about coins that were counted", async () => {
      await put();
      const id = await trade({ portfolioId: null });
      expect(await amount()).toBe(10);
      await answer(forget(request("/"), own(id)));
      expect(await amount()).toBe(10);
    });

    it("come along when a coin is added", async () => {
      await put({ boughtOn: "2024-02-29", paidUsd: "50" });
      expect(await coin()).toMatchObject({
        held: { amount: 10, typed: [{ id: portfolioId, name: "By hand", amount: 10 }] },
        purchases: [{ amount: 10, paidUsd: 50, portfolioId }],
      });
      await put({}, 409);
      await put({ boughtOn: "2024-03-01", paidUsd: "0", amount: "5" });
      expect(await amount()).toBe(15);
      await put({ boughtOn: "2024-03-01" }, 400);
      await put({ paidUsd: "5" }, 400);
      expect(await amount()).toBe(15);
    });

    it("can put right what doesn't match", async () => {
      await put();
      const fix = (status = 200) =>
        answer(match(request("/", { contract: LINK, portfolioId })), status);
      const id = await trade({ portfolioId: null, amount: "17" });
      await fix();
      expect(await amount()).toBe(17);
      await fix(409);
      // From here on it is about these coins.
      await answer(forget(request("/"), own(id)));
      expect((await coin()).held).toBeNull();
    });

    it("stay when the coin or the portfolio goes, and count there no more", async () => {
      const id = await trade();
      const asset = await prisma.asset.findFirstOrThrow({ where: { portfolioId } });
      const params = () => ({ params: Promise.resolve({ id: portfolioId, tokenId: asset.id }) });
      // Lowered by hand, which a purchase that is taken back can live with.
      await answer(setAmount(request("/", { amount: "3" }), params()));
      await answer(dropToken(request("/"), params()));
      expect(await prisma.purchase.findUnique({ where: { id } })).toMatchObject({
        portfolioId: null,
      });
      const other = await trade();
      await prisma.portfolio.delete({ where: { id: portfolioId } });
      expect(await prisma.purchase.findUnique({ where: { id: other } })).toMatchObject({
        portfolioId: null,
      });
    });

    it("only count in one's own portfolio that isn't synced", async () => {
      await prisma.portfolio.update({ where: { id: portfolioId }, data: { isSynced: true } });
      await trade({}, 409);
      session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
      await trade({}, 404);
      expect(await prisma.purchase.count()).toBe(0);
    });

    it("come from a file with their amounts, and take them along again", async () => {
      await put();
      const usd = 10;
      const trades = [
        { kind: "BUY", day: "2024-02-29", symbol: "LINK", amount: 5, usd },
        { kind: "SELL", day: "2024-03-01", symbol: "LINK", amount: 2, usd },
        { kind: "BUY", day: "2024-03-01", symbol: "BTC", amount: 0.5, usd },
        { kind: "SELL", day: "2024-03-02", symbol: "BTC", amount: 0.6, usd },
        { kind: "BUY", day: "2024-03-01", symbol: "KAS", amount: 100, usd },
      ];
      const { data } = await answer(bringTrades(request("/", { trades, save: true, portfolioId })));
      expect(data.oversold).toEqual(["BTC"]);
      expect(await amount()).toBe(13);
      expect((await coin("kaspa")).held.amount).toBe(100);
      expect((await coin("bitcoin")).held).toBeNull();
      const undo = { method: "DELETE", body: JSON.stringify({ ids: data.saved }) };
      await answer(takeBack(new NextRequest("https://nexus.test/", undo)));
      expect(await amount()).toBe(10);
      expect((await coin("kaspa")).held).toBeNull();
    });
  });

  it("come from a file, once, and can be taken back", async () => {
    fake.state.prices = { "coingecko:bitcoin": { usd: 60_000, change24h: 1 } };
    const trades = [
      { kind: "BUY", day: "2024-02-29", symbol: "LINK", amount: 10, usd: 50 },
      { kind: "BUY", day: "2024-02-29", symbol: "LINK", amount: 10, usd: 50 },
      { kind: "SELL", day: "2024-03-01", symbol: "LINK", amount: 5, usd: 40 },
      { kind: "BUY", day: "2024-03-01", symbol: "BTC", amount: 0.5, usd: null },
      { kind: "BUY", day: "2024-03-01", symbol: "NOSUCHCOIN", amount: 1, usd: 1 },
      { kind: "BUY", day: "2999-01-01", symbol: "LINK", amount: 1, usd: 1 },
      { kind: "GIFT" },
      null,
    ];
    const bring = async (more = {}, status = 200) =>
      (await answer(bringTrades(request("/", { trades, ...more })), status)).data;
    // One of them was written down by hand before.
    await answer(buy(request("/", { ...first, amount: "10", paidUsd: "51" })), 201);
    const preview = await bring();
    expect(preview).toMatchObject({
      known: 1,
      unreadable: 3,
      unknownSymbols: ["NOSUCHCOIN"],
      unpriced: [],
      saved: null,
    });
    expect(preview.coins).toMatchObject([
      { contract: LINK, name: "Chainlink", purchases: 1, sales: 1, estimated: 0 },
      { contract: "coingecko:bitcoin", purchases: 1, sales: 0, estimated: 1 },
    ]);
    expect(await prisma.purchase.count()).toBe(1);

    const { saved } = await bring({ save: true, leaveOut: [LINK] });
    expect(saved).toHaveLength(1);
    expect((await bring({ save: true })).saved).toHaveLength(2);
    expect(await bring({ save: true })).toMatchObject({ coins: [], known: 4, saved: [] });
    const { data } = await answer(listTrades());
    expect(data).toHaveLength(4);
    expect(data.find((t: { kind: string }) => t.kind === "SELL")).toMatchObject({
      coin: { id: "chainlink", symbol: "LINK" },
      gainUsd: 40 - 5 * 5.05,
    });
    // At noon that day it was half of what it is today.
    expect(data.find((t: { coin: { symbol: string } }) => t.coin.symbol === "BTC").paidUsd).toBe(
      15_000
    );

    const undo = (ids: unknown) =>
      answer(
        takeBack(
          new NextRequest("https://nexus.test/", {
            method: "DELETE",
            body: JSON.stringify({ ids }),
          })
        )
      );
    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    expect((await undo(saved)).data.count).toBe(0);
    session.user = { id: user.id, isDemo: false };
    expect((await undo(saved)).data.count).toBe(1);
    await undo("everything");
    expect(await prisma.purchase.count()).toBe(3);

    await bring({ trades: [] }, 400);
    await bring({ trades: Array(6001).fill(trades[0]) }, 400);
    fake.state.pricesDown = true;
    await bring({ trades: [{ ...trades[3], day: "2024-04-02" }] }, 502);
  });

  it("can be downloaded, and imported again", async () => {
    await answer(buy(request("/", { ...first, amount: "10", paidUsd: "50" })), 201);
    const sale = { ...first, kind: "SELL", boughtOn: "2025-01-01", amount: "4", paidUsd: "30" };
    await answer(buy(request("/", sale)), 201);
    const csv = await download(request("/?as=csv"));
    expect(csv.headers.get("content-disposition")).toMatch(
      /^attachment; filename="folioheron-.+\.csv"$/
    );
    const { trades } = readTradeFile(await csv.text());
    expect(trades).toMatchObject([
      { kind: "SELL", day: "2025-01-01", contract: LINK, amount: 4, usd: 30 },
      { kind: "BUY", day: "2024-02-29", contract: LINK, amount: 10, usd: 50 },
    ]);
    const again = async () =>
      (await answer(bringTrades(request("/", { trades, save: true })))).data;
    expect(await again()).toMatchObject({ known: 2, saved: [] });
    await prisma.purchase.deleteMany();
    expect((await again()).saved).toHaveLength(2);

    const xlsx = await download(request("/?as=xlsx"));
    expect(xlsx.status).toBe(200);
    const bytes = Buffer.from(await xlsx.arrayBuffer());
    expect(bytes.subarray(0, 2).toString()).toBe("PK");

    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    expect(readTradeFile(await (await download(request("/?as=csv"))).text()).trades).toEqual([]);
  });

  it("go to an accountant in one file, without what someone has now", async () => {
    await answer(buy(request("/", { ...first, amount: "10", paidUsd: "50" })), 201);
    const sale = { ...first, kind: "SELL", boughtOn: "2025-01-01", amount: "4", paidUsd: "30" };
    await answer(buy(request("/", sale)), 201);
    const folder = await download(request("/?as=accountant&year=2025&method=first"));
    expect(folder.status).toBe(200);
    expect(folder.headers.get("content-type")).toBe("application/zip");
    expect(folder.headers.get("content-disposition")).toContain("for-accountant-2025.zip");
    const files = unzipSync(new Uint8Array(await folder.arrayBuffer()));
    expect(Object.keys(files)).toEqual([
      "1-read-me-first.html",
      "2-folioheron-us-taxes-2025.xlsx",
      "3-all-purchases-and-sales.xlsx",
    ]);
    const readme = strFromU8(files["1-read-me-first.html"]);
    expect(readme).toContain("Crypto records for the tax year 2025");
    // 4 of the 10 had cost $20, and brought in $30.
    for (const amount of ["$30.00", "$20.00", "+$10.00"]) expect(readme).toContain(amount);
    const book = strFromU8(unzipSync(files["3-all-purchases-and-sales.xlsx"])["xl/workbook.xml"]);
    expect(book).toContain("Purchases and sales");
    expect(book).not.toContain("Holdings");

    const uk = await download(request("/?as=accountant&year=2024&method=uk"));
    expect(uk.status).toBe(200);
    expect(uk.headers.get("content-disposition")).toContain("for-accountant-2024-25.zip");
  });

  it("are compared with the same dollars in Bitcoin, Ethereum and shares", async () => {
    expect((await answer(compare(request("/")))).data).toBeNull();
    // Bitcoin costs half of today's price on any day in the past, so it doubled.
    fake.state.prices = { "coingecko:bitcoin": { usd: 30_000, change24h: 0 } };
    await answer(buy(request("/", { ...first, amount: "10", paidUsd: "50" })), 201);
    const sale = { ...first, kind: "SELL", boughtOn: "2025-01-01", amount: "4", paidUsd: "30" };
    await answer(buy(request("/", sale)), 201);
    expect((await answer(compare(request("/")))).data).toMatchObject({
      since: "2024-02-29",
      paidUsd: 20,
      gainUsd: 10,
      otherGainUsd: expect.closeTo(0),
      coins: [{ coin: { symbol: "LINK" } }],
      left: [],
    });
    await prisma.asset.create({
      data: {
        walletId: user.walletId,
        contract: LINK,
        symbol: "LINK",
        name: "Chainlink",
        balance: "6",
        decimals: 0,
        priceUsd: 8,
      },
    });
    fake.state.prices[LINK] = { usd: 8, change24h: 0 };
    expect((await answer(compare(request("/")))).data).toMatchObject({
      paidUsd: 50,
      gainUsd: 10 + 18,
      otherGainUsd: expect.closeTo(30),
    });
    // The index doubled in 2025, and has no number on New Year's Day.
    fake.state.prices.native = { usd: 2000, change24h: 0 };
    const gains = [];
    for (const rival of ["sp500", "ethereum", "nonsense"]) {
      const { data } = await answer(compare(request(`/?with=${rival}`)));
      gains.push(data.otherGainUsd);
    }
    expect(gains).toEqual([30, 30, 30].map((usd) => expect.closeTo(usd)));
    fake.state.pricesDown = true;
    await answer(compare(request("/?with=sp500")), 502);
    await answer(compare(request("/")), 502);
  });

  it("can be rewards, by hand and from a file, there and back", async () => {
    const reward = { ...first, boughtOn: "2025-03-01", amount: "2", paidUsd: "20", isReward: true };
    await answer(buy(request("/", reward)), 201);
    const trades = [
      { kind: "BUY", isReward: true, day: "2025-03-08", symbol: "LINK", amount: 1, usd: 12 },
      // Nobody can sell a reward away.
      { kind: "SELL", isReward: true, day: "2025-04-01", symbol: "LINK", amount: 1, usd: 15 },
    ];
    const { data } = await answer(bringTrades(request("/", { trades, save: true })));
    expect(data.coins).toMatchObject([{ purchases: 0, sales: 1, rewards: 1 }]);
    const report = (await answer(readTaxes(request("/")))).data;
    expect(report).toMatchObject({ lots: [{ costUsd: 10 }], rewards: [{ usd: 20 }, { usd: 12 }] });

    const again = readTradeFile(await (await download(request("/?as=csv"))).text()).trades;
    expect(again.map((t) => [t.kind, t.isReward])).toEqual([
      ["SELL", undefined],
      ["BUY", true],
      ["BUY", true],
    ]);
    expect((await download(request("/?as=tax"))).status).toBe(200);
  });

  it("can be typed in another currency, and count at the rate of that day", async () => {
    const euros = {
      ...first,
      boughtOn: "2018-05-02",
      amount: "4",
      paid: "€1.234,50",
      currency: "EUR",
    };
    const { data } = await answer(buy(request("/", euros)), 201);
    const saved = () => prisma.purchase.findUniqueOrThrow({ where: { id: data.id } });
    // 0.8 euros for a dollar in the tests.
    expect(await saved()).toMatchObject({ paidUsd: 1543.125, paid: 1234.5, currency: "EUR" });
    expect((await answer(listTrades())).data).toMatchObject([{ paid: 1234.5, currency: "EUR" }]);

    // Changed to dollars, nothing of the euros is left.
    const context = { params: Promise.resolve({ id: data.id }) };
    await answer(change(request("/", { ...euros, paid: "90", currency: "USD" }), context));
    expect(await saved()).toMatchObject({ paidUsd: 90, paid: null, currency: null });

    // Never taken for dollars when the rate or the currency isn't known.
    await answer(buy(request("/", { ...euros, currency: "nonsense" })), 400);
    await answer(buy(request("/", { ...euros, currency: "ZMW" })), 503);
    await answer(buy(request("/", { ...euros, paid: "a lot" })), 400);
    expect(await prisma.purchase.count()).toBe(1);

    const price = (query: string) =>
      readPrice(request(`/?day=2018-05-02${query}`), { params: Promise.resolve({ id: LINK }) });
    expect((await answer(price("&currency=EUR"))).data).toMatchObject({
      perUsd: 0.8,
      bank: "European Central Bank",
    });
    expect((await answer(price(""))).data).toMatchObject({ perUsd: 1, bank: null });
  });

  it("make a tax report for a year, only of what is theirs", async () => {
    const add = (body: object) => answer(buy(request("/", { ...first, ...body })), 201);
    await add({ boughtOn: "2023-01-10", amount: "10", paidUsd: "50" });
    await add({ boughtOn: "2024-12-01", amount: "10", paidUsd: "100" });
    await add({ kind: "SELL", boughtOn: "2025-01-15", amount: "15", paidUsd: "300" });
    await add({ kind: "SELL", boughtOn: "2024-02-01", amount: "1", paidUsd: "9" });
    const read = async (query = "") => (await answer(readTaxes(request(`/${query}`)))).data;
    expect(await read()).toMatchObject({
      years: [2025, 2024],
      year: 2025,
      lots: [
        { coin: { symbol: "LINK" }, amount: 9, costUsd: 45, gainUsd: 135, isLong: true },
        { coin: { symbol: "LINK" }, amount: 6, costUsd: 60, gainUsd: 60, isLong: false },
      ],
    });
    expect(await read("?year=2024")).toMatchObject({ year: 2024, lots: [{ gainUsd: 4 }] });

    // 10 for $50 less one, and 10 for $100, are $145 for 19.
    expect(await read("?year=2025&method=average")).toMatchObject({
      years: [2025, 2024],
      lots: [{ amount: 15, receivedUsd: 300, costUsd: 114.47, gainUsd: 185.53 }],
    });
    const other = await download(request("/?as=tax&year=2025&method=average"));
    expect(other.headers.get("content-disposition")).toContain("folioheron-average-cost-2025.xlsx");
    expect((await other.arrayBuffer()).byteLength).toBeGreaterThan(1000);

    // January is still in the tax year that began the April before.
    expect(await read("?method=uk")).toMatchObject({
      years: [2024, 2023],
      lots: [{ amount: 15, receivedUsd: 300, costUsd: 114.47, rule: "pool" }],
    });
    const uk = await download(request("/?as=tax&year=2024&method=uk"));
    expect(uk.headers.get("content-disposition")).toContain("folioheron-uk-taxes-2024-25.xlsx");

    // The service turns the first question away, so it is asked again a little later.
    fake.state.ratesBusy = 1;
    // In euros each amount has the rate of its own day: 0.5 before 2017, and 0.8 of the bank since.
    await add({ boughtOn: "2016-05-01", amount: "1", paidUsd: "100" });
    await add({ kind: "SELL", boughtOn: "2018-05-01", amount: "1", paidUsd: "100" });
    expect(await read("?year=2018&currency=EUR")).toMatchObject({
      currency: "EUR",
      bank: "European Central Bank",
      lots: [{ costUsd: 50, receivedUsd: 80, gainUsd: 30 }],
    });
    expect(await read("?year=2018&currency=nonsense")).toMatchObject({
      currency: "USD",
      bank: null,
      lots: [{ gainUsd: 0 }],
    });
    // The service hears a currency, and never a day someone bought something.
    expect(fake.state.dailyRatesAsked).toHaveLength(2);
    for (const asked of fake.state.dailyRatesAsked) {
      expect(asked).toMatch(/^\?base=USD&quotes=EUR&from=2009-01-01(&providers=ecb)?$/);
    }

    // Germany leaves the coins from 2023 tax-free, and the others stay under its limit.
    expect(await read("?year=2025&method=germany&currency=EUR")).toMatchObject({
      currency: "EUR",
      buyBacks: [],
      lots: [
        { amount: 9, costUsd: 36, receivedUsd: 144, isLong: true },
        { amount: 6, costUsd: 48, receivedUsd: 96, isLong: false },
      ],
    });
    // In Australia January is still in the tax year that began the July before.
    expect(await read("?method=australia&currency=AUD")).toMatchObject({
      years: [2024, 2023, 2017],
      bank: "Reserve Bank of Australia",
    });
    for (const [method, name] of [
      ["germany", "germany-taxes-2025"],
      ["australia", "australia-taxes-2024-25"],
      ["spain", "spain-taxes-2025"],
      ["portugal", "portugal-taxes-2025"],
      ["france", "france-taxes-2025"],
      ["brazil", "brazil-taxes-2025"],
    ]) {
      const year = name.match(/\d{4}/)![0];
      const file = await download(request(`/?as=tax&year=${year}&method=${method}`));
      expect(file.headers.get("content-disposition")).toContain(`folioheron-${name}.xlsx`);
      expect((await file.arrayBuffer()).byteLength).toBeGreaterThan(1000);
    }
    const euros = await download(request("/?as=tax&year=2018&currency=EUR"));
    expect(euros.headers.get("content-disposition")).toContain("folioheron-taxes-2018-eur.xlsx");
    // No rates, no wrong amounts.
    expect((await readTaxes(request("/?currency=ZMW"))).status).toBe(503);

    const file = await download(request("/?as=tax&year=2024"));
    expect(file.headers.get("content-disposition")).toContain("folioheron-us-taxes-2024.xlsx");
    expect(
      Buffer.from(await file.arrayBuffer())
        .subarray(0, 2)
        .toString()
    ).toBe("PK");

    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    expect(await read()).toMatchObject({ years: [], lots: [] });
  });

  it("happened somewhere, which the tax report goes by", async () => {
    const portfolio = await prisma.portfolio.create({
      data: { userId: session.user!.id, name: "Ledger" },
    });
    const add = async (body: object, status = 201) =>
      (await answer(buy(request("/", { ...first, ...body })), status)).data;
    await add({ boughtOn: "2023-01-10", amount: "1", paidUsd: "5", portfolioId: portfolio.id });
    const { id } = await add({
      boughtOn: "2024-01-10",
      amount: "1",
      paidUsd: "10",
      place: " Kraken ",
    });
    await add({
      kind: "SELL",
      boughtOn: "2025-02-01",
      amount: "1",
      paidUsd: "30",
      place: "Kraken",
    });
    await add({ place: "x".repeat(61) }, 400);
    const lots = async () => (await answer(readTaxes(request("/")))).data.lots;
    expect(await lots()).toMatchObject([{ costUsd: 10, place: "Kraken" }]);
    await answer(
      change(
        request("/", {
          ...first,
          boughtOn: "2024-01-10",
          amount: "1",
          paidUsd: "10",
          place: "Coinbase",
        }),
        own(id)
      )
    );
    expect(await lots()).toMatchObject([{ costUsd: 5, movedFrom: "Ledger" }]);

    // It is in the file to download, and comes back with it. A file can also have one for all.
    const { trades } = readTradeFile(await (await download(request("/?as=csv"))).text());
    expect(trades.map((t) => t.place)).toEqual(["Kraken", "Coinbase", "Ledger"]);
    const more = [
      { kind: "BUY", day: "2025-03-08", symbol: "LINK", amount: 1, usd: 12, place: "Ledger" },
      { kind: "BUY", day: "2025-03-09", symbol: "LINK", amount: 1, usd: 12 },
    ];
    await answer(bringTrades(request("/", { trades: more, place: "Binance", save: true })));
    const rows = await prisma.purchase.findMany({
      where: { paidUsd: 12 },
      orderBy: { boughtOn: "asc" },
    });
    expect(rows.map((r) => r.place)).toEqual(["Ledger", "Binance"]);
  });

  it("come with what the coin cost that day, when someone knows", async () => {
    fake.state.prices = { "coingecko:chainlink": { usd: 8, change24h: 1 } };
    const on = async (day: string, status = 200) =>
      (await answer(readPrice(request(`/?day=${day}`), own("chainlink")), status)).data;
    expect(await on("2024-02-29")).toMatchObject({ usd: 4 });
    expect(await on(new Date().toISOString().slice(0, 10))).toMatchObject({ usd: 8 });
    await on("yesterday", 400);
    // Someone who isn't signed in can ask about coins on the list, and no others.
    const { user } = session;
    session.user = null;
    expect(await on("2024-02-29")).toMatchObject({ usd: 4 });
    await answer(readPrice(request("/?day=2024-02-29"), own(UNLISTED)), 404);
    session.user = user;
    fake.state.pricesDown = true;
    expect(await on("2024-03-01")).toMatchObject({ usd: null });
  });

  it("work for a coin in a portfolio that isn't on the list, also while the market is down", async () => {
    const asset = { walletId: user.walletId, balance: "5", decimals: 0, priceUsd: 2 };
    await prisma.asset.createMany({
      data: [
        { ...asset, contract: MASK, symbol: "MASK", name: "Mask Network" },
        { ...asset, contract: UNLISTED, symbol: "NEW", name: "New Token" },
      ],
    });
    expect((await coin(MASK)).coin).toMatchObject({ id: "mask-network", marketCap: 1e6 });
    expect(await coin(UNLISTED)).toMatchObject({
      coin: { id: null, name: "New Token", price: 2 },
      held: { amount: 5, valueUsd: 10 },
    });
    await answer(buy(request("/", { ...first, contract: UNLISTED })), 201);
    expect((await coin(UNLISTED)).purchases).toHaveLength(1);

    session.user = { id: (await createUser(FRIEND)).id, isDemo: false };
    await coin(UNLISTED, 404);

    // The first list is asked for a few times before giving up, which takes a while.
    session.user = { id: user.id, isDemo: false };
    await prisma.marketData.deleteMany();
    forgetMarket();
    fake.state.marketDown = true;
    expect((await coin(UNLISTED)).coin.name).toBe("New Token");
  }, 15_000);
});

describe("categories", () => {
  const members = (id: string, status = 200) =>
    answer(readMembers(request("/"), { params: Promise.resolve({ id }) }), status);

  it("knows which coins are in one, and asks once a day", async () => {
    const [first, second] = await Promise.all([members("layer-1"), members("layer-1")]);
    expect(first.data).toEqual(["bitcoin", "ethereum", "kaspa"]);
    expect(second.data).toEqual(first.data);
    expect(fake.state.marketCalls).toBe(1);

    // Two days later the service is down, and the old one stays.
    const then = new Date(Date.now() - 48 * 60 * 60_000);
    await prisma.marketData.update({
      where: { key: "category:layer-1" },
      data: { fetchedAt: then, startedAt: then },
    });
    fake.state.marketDown = true;
    expect((await members("layer-1")).data).toHaveLength(3);
    expect(fake.state.marketCalls).toBeGreaterThan(1);
  });

  it("only looks up the ones on offer, and says when one can't be read", async () => {
    await members("anything", 404);
    expect(fake.state.marketCalls).toBe(0);
    fake.state.marketDown = true;
    expect((await members("gaming", 502)).error).toContain("Try again");
  });

  it("has one more ready after each scheduled check, until none is old", async () => {
    await prisma.marketData.createMany({
      data: KEPT_CATEGORIES.filter((id) => !["layer-1", "meme-token"].includes(id)).map((id) => ({
        key: `category:${id}`,
        data: ["bitcoin"],
        fetchedAt: new Date(),
        startedAt: new Date(),
      })),
    });
    const hadOne = [];
    for (let i = 0; i < 3; i++) hadOne.push(await refreshOneCategory());
    expect(hadOne).toEqual([true, true, false]);
    expect(fake.state.marketCalls).toBe(2);
    expect((await members("meme-token")).data).toEqual(["bonk"]);
    expect(fake.state.marketCalls).toBe(2);
  });
});

describe("from the market to the rest of Folioheron", () => {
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
