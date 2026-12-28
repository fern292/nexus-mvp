import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, fake, LINK, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as alerts, POST as watch } from "@/app/api/alerts/route";
import { GET as watchable } from "@/app/api/alerts/tokens/route";
import { GET as listAssets } from "@/app/api/assets/route";
import { POST as syncNow } from "@/app/api/assets/sync/route";
import { GET as risks } from "@/app/api/assets/risks/route";
import { GET as trends } from "@/app/api/assets/trends/route";
import { GET as history } from "@/app/api/dashboard/history/route";
import { GET as movers } from "@/app/api/dashboard/movers/route";
import { GET as summary } from "@/app/api/dashboard/summary/route";
import { DELETE as remove, PUT as change } from "@/app/api/portfolios/[id]/route";
import {
  DELETE as removeToken,
  PUT as setAmount,
} from "@/app/api/portfolios/[id]/tokens/[tokenId]/route";
import { POST as addToken } from "@/app/api/portfolios/[id]/tokens/route";
import { GET as list, POST as create } from "@/app/api/portfolios/route";
import { GET as risk } from "@/app/api/tokens/risk/route";
import { GET as search } from "@/app/api/tokens/route";
import { DELETE as removeWallet } from "@/app/api/wallets/[id]/route";
import { POST as addWallet } from "@/app/api/wallets/route";
import { findOrCreateUser } from "@/lib/auth";
import { runScheduledCheck } from "@/lib/cron";

setUpTestWorld();

const FRIEND = "0x4444444444444444444444444444444444444444";
const FAKE_LINK = "0x9999999999999999999999999999999999999999";
const BTC = "coingecko:bitcoin";
const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";

const request = (path: string, body?: unknown) =>
  new NextRequest(`https://nexus.test${path}`, {
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });
const at = <T>(params: T) => ({ params: Promise.resolve(params) });

/** The JSON of an answer, which has to have the given status. */
async function answer(response: Promise<Response>, status = 200) {
  const res = await response;
  const json = await res.json();
  expect(res.status, JSON.stringify(json)).toBe(status);
  return json;
}

const newPortfolio = async (name: string): Promise<string> =>
  (await answer(create(request("/", { name })), 201)).data.id;
const type = (id: string, contract: string, amount: string, status = 201) =>
  answer(addToken(request("/", { contract, amount }), at({ id })), status);
const total = async (id?: string): Promise<number> =>
  (await answer(summary(request(`/?${id ? `portfolioId=${id}` : ""}`)))).totalUsd;
const held = async (query = ""): Promise<Array<{ id: string; symbol: string; balance: string }>> =>
  (await answer(listAssets(request(`/?${query}`)))).data;

async function signIn(address = WALLET) {
  const user = await findOrCreateUser(address);
  session.user = { id: user.id, isDemo: false };
  const { data } = await answer(list());
  return { userId: user.id, portfolioId: data[0].id as string };
}

beforeEach(() => {
  session.user = null;
  fake.state.wallets[WALLET] = { eth: tokens(2), tokens: { [LINK]: tokens(10) } };
  fake.state.wallets[FRIEND] = { eth: tokens(1), tokens: {} };
  fake.state.prices = {
    native: { usd: 1000, change24h: 0 },
    [LINK]: { usd: 8, change24h: 0 },
    "coingecko:bitcoin": { usd: 50000, change24h: 0 },
  };
});

describe("kept by hand", () => {
  it("starts empty, and never changes because of the wallet someone signs in with", async () => {
    const { portfolioId } = await signIn();
    expect(await prisma.wallet.count()).toBe(0);
    expect(await total()).toBe(0);

    await type(portfolioId, LINK, "500");
    await type(portfolioId, BTC, "0.1");
    expect(await total(portfolioId)).toBe(9000);
    await runScheduledCheck();
    await answer(syncNow(request("/", {})));
    expect(await total(portfolioId)).toBe(9000);
  });

  it("changes and removes typed amounts", async () => {
    const { portfolioId } = await signIn();
    const { data } = await type(portfolioId, LINK, "1.5");
    await type(portfolioId, LINK, "2", 409);
    await type(portfolioId, LINK, "0", 400);
    await type(portfolioId, "not-a-token", "1", 400);

    const params = () => at({ id: portfolioId, tokenId: data.id });
    await answer(setAmount(request("/", { amount: "2.25" }), params()));
    expect(await held()).toMatchObject([{ symbol: "LINK", balance: "2250000000000000000" }]);
    expect(await total()).toBe(18);
    await answer(removeToken(request("/"), params()));
    expect(await held()).toEqual([]);
  });

  it("records history for amounts that no wallet sync would", async () => {
    const { portfolioId } = await signIn();
    await type(portfolioId, LINK, "10");
    const old = new Date(Date.now() - 21 * 60 * 60 * 1000);
    await prisma.portfolioSnapshot.updateMany({ data: { createdAt: old } });
    await prisma.asset.updateMany({ data: { priceUpdatedAt: old } });
    fake.state.prices[LINK].usd = 9;

    await runScheduledCheck();
    const { points } = await answer(history(request(`/?portfolioId=${portfolioId}`)));
    expect(points.map((p: { totalUsd: number }) => p.totalUsd)).toEqual([80, 90]);
  });
});

describe("syncing", () => {
  it("shows the wallet instead of the typed amounts, and brings those back", async () => {
    const { portfolioId } = await signIn();
    await type(portfolioId, LINK, "500");
    await answer(addWallet(request("/", { address: WALLET, portfolioId })), 201);

    expect((await held()).map((a) => [a.symbol, a.balance])).toEqual([
      ["ETH", tokens(2).toString()],
      ["LINK", tokens(10).toString()],
    ]);
    expect(await total()).toBe(2080);
    await type(portfolioId, BTC, "1", 409);

    const put = (body: unknown) => answer(change(request("/", body), at({ id: portfolioId })));
    await put({ isSynced: false });
    expect((await held()).map((a) => a.balance)).toEqual([tokens(500).toString()]);
    expect(await total()).toBe(4000);
    // Nothing on screen needs the wallet now, so it isn't read either.
    expect((await runScheduledCheck()).walletsSynced).toBe(0);
    await put({ isSynced: true });
    expect(await total()).toBe(2080);
  });

  it("needs a wallet, and stops when the last one leaves", async () => {
    const { portfolioId } = await signIn();
    const on = () => change(request("/", { isSynced: true }), at({ id: portfolioId }));
    await answer(on(), 400);
    const { data } = await answer(addWallet(request("/", { address: WALLET, portfolioId })), 201);
    await answer(removeWallet(request("/"), at({ id: data.id })));
    expect((await answer(list())).data[0]).toMatchObject({ isSynced: false, wallets: [] });
  });
});

describe("several portfolios", () => {
  it("holds several wallets each, and counts a shared wallet once", async () => {
    const { portfolioId: first } = await signIn();
    const second = await newPortfolio("Trading");
    const third = await newPortfolio("Long term");
    const put = (address: string, portfolioId: string) =>
      answer(addWallet(request("/", { address, portfolioId })), 201);
    await put(WALLET, first);
    await put(FRIEND, first);
    await put(WALLET, second);
    await type(third, BTC, "0.01");
    await answer(addWallet(request("/", { address: WALLET, portfolioId: second })), 409);

    expect(await total(first)).toBe(3080);
    expect(await total(second)).toBe(2080);
    expect(await total(third)).toBe(500);
    expect(await total()).toBe(3580);
    expect(await prisma.wallet.count()).toBe(2);
    const { data } = await answer(list());
    expect(data.map((p: { name: string }) => p.name)).toEqual([
      "My portfolio",
      "Trading",
      "Long term",
    ]);

    const latest = async (id: string) =>
      (await answer(history(request(`/?portfolioId=${id}`)))).points.at(-1).totalUsd;
    expect([await latest(first), await latest(second), await latest(third)]).toEqual([
      3080, 2080, 500,
    ]);
    expect((await answer(history(request("/")))).points.at(-1).totalUsd).toBe(3580);
  });

  it("takes a wallet out of one portfolio and leaves it in the other", async () => {
    const { portfolioId: first } = await signIn();
    const second = await newPortfolio("Trading");
    for (const portfolioId of [first, second]) {
      await answer(addWallet(request("/", { address: WALLET, portfolioId })), 201);
    }
    const { id } = await prisma.wallet.findFirstOrThrow();
    const out = (portfolioId: string) =>
      removeWallet(request(`/?portfolioId=${portfolioId}`), at({ id }));
    await answer(out(first));
    expect(await total(first)).toBe(0);
    expect(await total(second)).toBe(2080);
    await answer(out(first), 404);
    await answer(out(second));
    expect(await prisma.wallet.count()).toBe(0);
  });

  it("deletes one with what only it had, and keeps every alert", async () => {
    const { portfolioId: first } = await signIn();
    const second = await newPortfolio("Trading");
    await type(first, LINK, "5");
    await answer(addWallet(request("/", { address: WALLET, portfolioId: second })), 201);
    for (const contract of ["native", LINK]) {
      await answer(watch(request("/", { type: "PRICE_ABOVE", contract, threshold: "1" })), 201);
    }

    await answer(remove(request("/"), at({ id: second })));
    expect(await prisma.wallet.count()).toBe(0);
    expect(await total()).toBe(40);
    const { data } = await answer(alerts());
    expect(data.map((a: { symbol: string }) => a.symbol).sort()).toEqual(["ETH", "LINK"]);
    await answer(remove(request("/"), at({ id: first })), 400);
  });

  it("watches a token that isn't in any portfolio", async () => {
    await signIn();
    const alert = { type: "PRICE_ABOVE", threshold: "1" };
    await answer(
      watch(request("/", { ...alert, contract: LINK.toUpperCase().replace("X", "x") })),
      201
    );
    const { data } = await answer(alerts());
    expect(data).toMatchObject([{ contract: LINK, name: "Chainlink", priceUsd: 8 }]);
    await answer(watch(request("/", alert)), 400);
    await answer(watch(request("/", { ...alert, contract: FRIEND })), 400);
  });

  it("refuses a second one with the same name, but lets one change its case", async () => {
    const { portfolioId } = await signIn();
    const id = await newPortfolio("Trading");
    await answer(create(request("/", { name: "trading" })), 409);
    const rename = (name: string) => change(request("/", { name }), at({ id }));
    await answer(rename("My Portfolio"), 409);
    await answer(rename("TRADING"));
    await answer(change(request("/", { name: "" }), at({ id: portfolioId })), 400);
  });

  it("offers each token once for alerts", async () => {
    const { portfolioId } = await signIn();
    await answer(addWallet(request("/", { address: WALLET, portfolioId })), 201);
    await type(await newPortfolio("Other"), LINK, "3");
    const { data } = await answer(watchable());
    expect(data.map((t: { symbol: string }) => t.symbol)).toEqual(["ETH", "LINK"]);
  });
});

it("keeps other people out of a portfolio", async () => {
  const theirs = await createUser(FRIEND);
  await signIn();
  const id = theirs.portfolioId;
  const typed = await prisma.asset.create({
    data: { portfolioId: id, contract: LINK, balance: "5" },
  });

  await answer(summary(request(`/?portfolioId=${id}`)), 404);
  await answer(listAssets(request(`/?portfolioId=${id}`)), 404);
  await answer(history(request(`/?portfolioId=${id}`)), 404);
  await answer(syncNow(request("/", { portfolioId: id })), 404);
  await answer(change(request("/", { name: "Mine" }), at({ id })), 404);
  await answer(remove(request("/"), at({ id })), 404);
  await answer(addWallet(request("/", { address: WALLET, portfolioId: id })), 404);
  await type(id, LINK, "1", 404);
  const params = () => at({ id, tokenId: typed.id });
  await answer(setAmount(request("/", { amount: "1" }), params()), 404);
  await answer(removeToken(request("/"), params()), 404);
});

describe("token search", () => {
  const find = async (q: string) =>
    (await answer(search(request(`/?q=${encodeURIComponent(q)}`)))).data;

  it("finds listed tokens by symbol, name and address, with a price", async () => {
    await signIn();
    expect((await find("btc"))[0]).toMatchObject({ contract: BTC, priceUsd: 50000, listed: true });
    expect((await find("chainl"))[0]).toMatchObject({ contract: LINK, priceUsd: 8 });
    expect(await find(LINK.toUpperCase().replace("0X", "0x"))).toMatchObject([{ symbol: "LINK" }]);
    // From the downloaded list, and only its Ethereum entry.
    expect(await find("mask")).toMatchObject([{ name: "Mask Network", priceUsd: null }]);
  });

  it("says so when a pasted address is a stranger using a known token's name", async () => {
    const { portfolioId } = await signIn();
    fake.state.tokenInfo[FAKE_LINK] = { symbol: "LINK", name: "ChainLink Token", decimals: 9 };
    expect((await find("link")).map((t: { contract: string }) => t.contract)).not.toContain(
      FAKE_LINK
    );
    expect(await find(FAKE_LINK)).toMatchObject([{ listed: false, looksLike: "Chainlink" }]);
    expect(await find(FRIEND)).toEqual([]);

    await type(portfolioId, FAKE_LINK, "2");
    expect(await held()).toMatchObject([{ balance: "2000000000", valueUsd: null }]);
  });

  it("doesn't take an outage for a missing token", async () => {
    await signIn();
    fake.state.rpcDown = true;
    await answer(search(request(`/?q=${FAKE_LINK}`)), 502);
  });
});

describe("what the dashboard draws", () => {
  const record = async (daysAgo: number[]) => {
    const { id: userId } = session.user!;
    await prisma.portfolioSnapshot.deleteMany({ where: { userId } });
    await prisma.portfolioSnapshot.createMany({
      data: daysAgo.map((days) => ({
        userId,
        totalUsd: String(100 + days),
        data: {},
        createdAt: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
      })),
    });
  };

  it("only offers a range with that much history behind it", async () => {
    await signIn();
    await record([]);
    expect(await answer(history(request("/?range=1Y")))).toEqual({
      range: "1D",
      ranges: ["1D"],
      recordedSince: null,
      points: [],
    });

    await record([3, 2, 1, 0]);
    const young = await answer(history(request("/?range=1Y")));
    expect(young).toMatchObject({ range: "1W", ranges: ["1D", "1W"] });
    expect(young.points).toHaveLength(4);
    expect(young.recordedSince).not.toBeNull();

    await record([200, 20, 5, 0.5, 0]);
    const old = await answer(history(request("/?range=1M")));
    expect(old).toMatchObject({ range: "1M", ranges: ["1D", "1W", "1M", "1Y"] });
    expect(old).toMatchObject({ recordedSince: null });
    expect(old.points.map((p: { totalUsd: number }) => p.totalUsd)).toEqual([120, 105, 100.5, 100]);
    expect((await answer(history(request("/?range=1D")))).points).toHaveLength(2);
  });

  it("says which tokens moved the total, by how much, biggest first", async () => {
    const { portfolioId } = await signIn();
    fake.state.prices.native = { usd: 1100, change24h: 10 };
    fake.state.prices[LINK] = { usd: 9, change24h: -10 };
    await type(portfolioId, "native", "1");
    await type(portfolioId, LINK, "1000");
    const { data } = await answer(movers(request("/")));
    expect(data.map((m: { symbol: string }) => m.symbol)).toEqual(["LINK", "ETH"]);
    // From $10,000 to $9,000, and from $1,000 to $1,100.
    expect(data[0].gainUsd).toBeCloseTo(-1000);
    expect(data[1].gainUsd).toBeCloseTo(100);
    const { data: first } = await answer(movers(request("/?limit=1")));
    expect(first).toHaveLength(1);
  });

  it("marks coins that show signs of a scam, and warns before one is added", async () => {
    const { portfolioId } = await signIn();
    fake.state.safety[LINK] = { is_open_source: "1", is_honeypot: "1" };
    fake.state.safety[USDC] = { is_open_source: "1", is_mintable: "1", owner_address: LINK };
    for (const contract of ["native", LINK, USDC]) await type(portfolioId, contract, "1");
    expect((await answer(risks(request("/")))).data).toEqual([LINK]);
    const calls = fake.state.safetyCalls;
    expect((await answer(risks(request(`/?portfolioId=${portfolioId}`)))).data).toEqual([LINK]);
    expect((await answer(risk(request(`/?contract=${LINK}`)))).data.safety.level).toBe("danger");
    expect(fake.state.safetyCalls).toBe(calls);
    expect((await answer(risk(request("/?contract=native")))).data).toEqual({ state: "none" });
    await answer(risk(request("/?contract=https://example.com")), 400);

    // A coin that a second test could sell isn't marked. Without that test, it waits.
    await prisma.marketData.deleteMany({ where: { key: { startsWith: "safety:" } } });
    fake.state.saleTestDown = true;
    expect((await answer(risk(request(`/?contract=${LINK}`)))).data).toEqual({ state: "later" });
    fake.state.saleTestDown = false;
    fake.state.saleTests[LINK] = { simulationSuccess: true, honeypotResult: { isHoneypot: false } };
    await prisma.marketData.deleteMany({ where: { key: { startsWith: "safety:" } } });
    expect((await answer(risks(request("/")))).data).toEqual([]);
    fake.state.saleTests[LINK] = { simulationSuccess: true, honeypotResult: { isHoneypot: true } };
    await prisma.marketData.deleteMany({ where: { key: { startsWith: "safety:" } } });
    expect((await answer(risks(request("/")))).data).toEqual([LINK]);

    // While it can't be checked again, the mark from before stays.
    await prisma.marketData.updateMany({
      data: { fetchedAt: new Date(0), startedAt: new Date(0) },
    });
    fake.state.safetyDown = true;
    expect((await answer(risks(request("/")))).data).toEqual([LINK]);
  });

  it("gives price lines only to tokens with a week of prices", async () => {
    const { portfolioId } = await signIn();
    fake.state.prices.native = { usd: 1600, change24h: 1 };
    fake.state.prices[LINK] = { usd: 8, change24h: 1, days: 4 };
    await type(portfolioId, "native", "1");
    await type(portfolioId, LINK, "1");
    const { data } = await answer(trends(request("/")));
    expect(Object.keys(data)).toEqual(["native"]);
    expect(data.native).toHaveLength(42);
    expect(data.native.at(-1)).toBeCloseTo(1600);

    fake.state.pricesDown = true;
    expect(await answer(trends(request("/")))).toEqual({ data: {} });
  });
});
