import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, fake, LINK, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as watchable } from "@/app/api/alerts/tokens/route";
import { GET as listAssets } from "@/app/api/assets/route";
import { POST as syncNow } from "@/app/api/assets/sync/route";
import { GET as history } from "@/app/api/dashboard/history/route";
import { GET as summary } from "@/app/api/dashboard/summary/route";
import { DELETE as remove, PUT as change } from "@/app/api/portfolios/[id]/route";
import {
  DELETE as removeToken,
  PUT as setAmount,
} from "@/app/api/portfolios/[id]/tokens/[tokenId]/route";
import { POST as addToken } from "@/app/api/portfolios/[id]/tokens/route";
import { GET as list, POST as create } from "@/app/api/portfolios/route";
import { GET as search } from "@/app/api/tokens/route";
import { DELETE as removeWallet } from "@/app/api/wallets/[id]/route";
import { POST as addWallet } from "@/app/api/wallets/route";
import { findOrCreateUser } from "@/lib/auth";
import { runScheduledCheck } from "@/lib/cron";
import { createDemoUser } from "@/lib/demo-user";

setUpTestWorld();

const FRIEND = "0x4444444444444444444444444444444444444444";
const FAKE_LINK = "0x9999999999999999999999999999999999999999";
const BTC = "coingecko:bitcoin";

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

  it("deletes one with what only it had, and keeps alerts on tokens held elsewhere", async () => {
    const { userId, portfolioId: first } = await signIn();
    const second = await newPortfolio("Trading");
    await type(first, LINK, "5");
    await answer(addWallet(request("/", { address: WALLET, portfolioId: second })), 201);
    const assets = await prisma.asset.findMany({ where: { walletId: { not: null } } });
    for (const { id: assetId } of assets) {
      const data = { userId, assetId, type: "PRICE_ABOVE", threshold: "1" } as const;
      await prisma.alert.create({ data });
    }

    await answer(remove(request("/"), at({ id: second })));
    expect(await prisma.wallet.count()).toBe(0);
    const alerts = await prisma.alert.findMany({ include: { asset: true } });
    expect(alerts.map((a) => [a.asset?.contract, a.asset?.portfolioId])).toEqual([[LINK, first]]);
    expect(await total()).toBe(40);
    await answer(remove(request("/"), at({ id: first })), 400);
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

it("gives the demo one synced portfolio and one kept by hand", async () => {
  const { id } = await createDemoUser();
  session.user = { id, isDemo: true };
  const { data } = await answer(list());
  expect(data).toMatchObject([
    { name: "My wallets", isSynced: true, tokenCount: 8 },
    { name: "Long term", isSynced: false, tokenCount: 3 },
  ]);
  expect(await total()).toBeCloseTo(data[0].totalUsd + data[1].totalUsd, 2);
  await type(data[1].id, FAKE_LINK, "1", 400);
  await answer(addWallet(request("/", { address: FRIEND, portfolioId: data[1].id })), 403);
});
