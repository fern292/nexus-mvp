import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, DEMO_ADDRESS, fake, LINK, setUpTestWorld, tokens } from "../support/setup";

type User = { id: string; address: string; isDemo: boolean };
const session = vi.hoisted(() => ({ user: null as null | User }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as arrivals } from "@/app/api/arrivals/route";
import { GET as listAssets } from "@/app/api/assets/route";
import { POST as receive } from "@/app/api/demo/receive/route";
import { POST as send } from "@/app/api/demo/send/route";
import { DELETE as deleteFeedback } from "@/app/api/feedback/[id]/route";
import { GET as readFeedback, POST as give, PUT as markRead } from "@/app/api/feedback/route";
import { GET as listTrades } from "@/app/api/purchases/route";
import { POST as addToken } from "@/app/api/portfolios/[id]/tokens/route";
import { GET as list } from "@/app/api/portfolios/route";
import { GET as getSettings } from "@/app/api/settings/route";
import { GET as search } from "@/app/api/tokens/route";
import { DELETE as removeWallet } from "@/app/api/wallets/[id]/route";
import { GET as wallets, POST as addWallet } from "@/app/api/wallets/route";
import { checkAlerts } from "@/lib/alert-checker";
import { toAmount } from "@/lib/format";
import { createDemoUser } from "@/lib/demo-user";

setUpTestWorld();

const REAL = "0x4444444444444444444444444444444444444444";
const UNLISTED = "0x9999999999999999999999999999999999999999";

const request = (path: string, body?: unknown, ip = "203.0.113.1") =>
  new NextRequest(`https://nexus.test${path}`, {
    headers: { "x-forwarded-for": ip },
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });
const at = <T>(params: T) => ({ params: Promise.resolve(params) });
async function answer(response: Promise<Response>, status = 200) {
  const res = await response;
  const json = await res.json();
  expect(res.status, JSON.stringify(json)).toBe(status);
  return json;
}

async function openDemo(address = DEMO_ADDRESS) {
  const { id } = await createDemoUser(address);
  session.user = { id, address, isDemo: true };
  const { data } = await answer(list());
  return { id, synced: data[0], typed: data[1] };
}

beforeEach(() => {
  session.user = null;
  fake.state.prices = {
    native: { usd: 2000, change24h: 1 },
    [LINK]: { usd: 20, change24h: -2 },
  };
});

describe("the demo", () => {
  it("starts with one synced portfolio and one kept by hand, at real prices", async () => {
    const { synced, typed } = await openDemo();
    expect(synced).toMatchObject({ name: "My wallets", isSynced: true, tokenCount: 8 });
    expect(typed).toMatchObject({ name: "Long term", isSynced: false, tokenCount: 3 });
    const { data } = await answer(listAssets(request("/")));
    const link = data.find((a: { contract: string }) => a.contract === LINK);
    expect(link).toMatchObject({ priceUsd: 20, change24h: -2 });
  });

  it("has purchases of every coin that add up to what is there, and two sales", async () => {
    for (const isDown of [false, true]) {
      fake.state.pricesDown = isDown;
      const { id, typed } = await openDemo();
      const [assets, trades] = await Promise.all([
        prisma.asset.findMany({
          where: { OR: [{ wallet: { userId: id } }, { portfolioId: typed.id }] },
        }),
        prisma.purchase.findMany({ where: { userId: id } }),
      ]);
      const sum = (contract: string, isTyped: boolean) => [
        assets
          .filter((a) => a.contract === contract && (a.portfolioId !== null) === isTyped)
          .reduce((total, a) => total + toAmount(a.balance, a.decimals), 0),
        trades
          .filter((t) => t.contract === contract && (t.portfolioId !== null) === isTyped)
          .reduce((total, t) => total + (t.kind === "BUY" ? t.amount : -t.amount), 0),
      ];
      for (const contract of new Set(assets.map((a) => a.contract))) {
        for (const isTyped of [true, false]) {
          const [held, bought] = sum(contract, isTyped);
          expect(bought).toBeCloseTo(held, 6);
        }
      }
      expect(trades.filter((t) => t.kind === "SELL")).toHaveLength(2);
      const { data } = await answer(listTrades());
      const gains = data.flatMap((t: { gainUsd: number | null }) => t.gainUsd ?? []);
      // With prices that are known, the stand-in has every past day at half of today's.
      if (isDown) expect(gains.map(Math.sign).sort()).toEqual([-1, 1]);
    }
  });

  it("starts without Ethereum and without the price service too", async () => {
    fake.state.rpcDown = true;
    fake.state.pricesDown = true;
    const { synced } = await openDemo();
    expect(synced.totalUsd).toBeGreaterThan(1000);
  });

  it("has one alert that goes off at the first check", async () => {
    const { id } = await openDemo();
    const { triggered } = await checkAlerts(id);
    expect(triggered.map((t) => t.message)).toEqual([expect.stringMatching(/^Chainlink is at/)]);
    expect((await checkAlerts(id)).triggered).toHaveLength(0);
  });

  it("finds any token, and follows a real wallet", async () => {
    const { synced, typed } = await openDemo();
    fake.state.tokenInfo[UNLISTED] = { symbol: "ODD", name: "Odd Token", decimals: 18 };
    expect((await answer(search(request(`/?q=${UNLISTED}`)))).data).toHaveLength(1);
    const token = { contract: UNLISTED, amount: "3" };
    await answer(addToken(request("/", token), at({ id: typed.id })), 201);

    fake.state.wallets[REAL] = { eth: tokens(3), tokens: {} };
    await answer(addWallet(request("/", { address: REAL, portfolioId: synced.id })), 201);
    const { data } = await answer(wallets());
    expect(data).toHaveLength(3);
    expect(data.find((w: { address: string }) => w.address === REAL)).toMatchObject({
      isPrimary: false,
      valueUsd: 6000,
    });
  });

  it("gives the demo wallet back its coins when it was removed and added again", async () => {
    const { synced } = await openDemo();
    const own = async () =>
      (await answer(wallets())).data.find((w: { address: string }) => w.address === DEMO_ADDRESS);
    const before = await own();
    await answer(removeWallet(request("/"), at({ id: before.id })));
    expect(await own()).toBeUndefined();
    await answer(addWallet(request("/", { address: DEMO_ADDRESS, portfolioId: synced.id })), 201);
    expect(await own()).toMatchObject({ isPrimary: true, tokenCount: before.tokenCount });
  });
});

describe("coins arriving in the demo wallet", () => {
  const look = async (since: string) =>
    (await answer(arrivals(request(`/?since=${encodeURIComponent(since)}`)))).data;

  it("come in like real ones, and set off the alert for new tokens", async () => {
    const { id } = await openDemo();
    const since = new Date().toISOString();
    expect(await look(since)).toEqual([]);

    await answer(receive(request("/", { size: "few" })));
    const [few] = await look(since);
    expect(few).toMatchObject({ symbol: "UNI", wallet: { address: DEMO_ADDRESS } });
    expect(few.valueUsd).toBeGreaterThan(0);
    const told = await prisma.notification.findMany({ where: { userId: id } });
    expect(told.some((n) => /UNI/.test(n.message))).toBe(true);

    await answer(receive(request("/", { size: "many" })));
    const both = await look(since);
    expect(both).toHaveLength(2);
    expect(both[0]).toMatchObject({ symbol: "ETH", amount: "200000000000000000", valueUsd: 400 });
  });

  it("leave as well, with a warning", async () => {
    const { id } = await openDemo();
    await answer(send());
    const told = await prisma.notification.findMany({ where: { userId: id } });
    expect(told.map((n) => n.message)).toContainEqual(
      expect.stringMatching(/^Sent: 3\.375 AAVE\. If this wasn't you/)
    );
  });

  it("arrive while the price service is down as well", async () => {
    await openDemo();
    const since = new Date().toISOString();
    fake.state.pricesDown = true;
    await answer(receive(request("/", { size: "few" })));
    expect(await look(since)).toHaveLength(1);
  });

  it("are for demo wallets only, and need one that is synced", async () => {
    const { synced } = await openDemo();
    await answer(receive(request("/", { size: "lots" })), 400);
    await prisma.portfolio.update({ where: { id: synced.id }, data: { isSynced: false } });
    await answer(receive(request("/", { size: "few" })), 409);

    const real = await createUser(REAL);
    session.user = { id: real.id, address: REAL, isDemo: false };
    await answer(receive(request("/", { size: "few" })), 403);
  });
});

describe("feedback", () => {
  const good = { mood: "GOOD", message: "More charts, please", page: "/alerts", isPhone: true };
  const stored = () => prisma.feedback.findMany();
  async function asOwner() {
    vi.stubEnv("OWNER_ADDRESS", ` ${REAL.toUpperCase().replace("0X", "0x")}, nonsense`);
    const owner = await createUser(REAL);
    session.user = { id: owner.id, address: REAL, isDemo: false };
  }

  it("is kept without anything that says who sent it", async () => {
    await openDemo();
    await answer(give(request("/", { ...good, email: "me@example.com" })), 201);
    const [saved] = await stored();
    expect(saved).toMatchObject({ ...good, isRead: false });
    expect(JSON.stringify(saved)).not.toMatch(/example\.com|203\.0\.113|0x5555/);
  });

  it("asks for a mood and a few words, and takes no more than it should", async () => {
    await openDemo();
    const refuse = (change: object) => answer(give(request("/", { ...good, ...change })), 400);
    await refuse({ mood: "GREAT" });
    await refuse({ message: "  \u202e " });
    await refuse({ message: "a".repeat(1001) });
    await refuse({ message: 5 });
    await answer(give(request("/", { ...good, page: "https://evil.test", message: "Hi" })), 201);
    expect(await stored()).toMatchObject([{ page: "/" }]);
  });

  it("quietly drops what a program sends, and the same words twice", async () => {
    await openDemo();
    await answer(give(request("/", { ...good, website: "https://spam.test" })), 201);
    expect(await stored()).toHaveLength(0);
    await answer(give(request("/", good)), 201);
    await answer(give(request("/", good)), 201);
    expect(await stored()).toHaveLength(1);
  });

  it("stops one visitor after five in an hour, also with a new demo", async () => {
    await openDemo();
    for (let i = 0; i < 5; i++) await answer(give(request("/", { ...good, message: `${i}` })), 201);
    await openDemo("0x6666666666666666666666666666666666666666");
    await answer(give(request("/", good)), 429);
    await answer(give(request("/", good, "203.0.113.2")), 201);
  });

  it("can only be read and thrown away by the owner", async () => {
    await openDemo();
    await answer(give(request("/", good)), 201);
    const [{ id }] = await stored();
    const refused = async (status: number) => {
      await answer(readFeedback(request("/")), status);
      await answer(markRead(), status);
      await answer(deleteFeedback(request("/"), at({ id })), status);
    };
    await refused(404);
    expect((await answer(getSettings())).feedback).toBeNull();
    const other = await createUser();
    session.user = {
      id: other.id,
      address: "0x1111111111111111111111111111111111111111",
      isDemo: false,
    };
    await refused(404);
    session.user = null;
    await refused(401);

    await asOwner();
    expect((await answer(getSettings())).feedback).toEqual({ unread: 1 });
    expect(await answer(readFeedback(request("/")))).toMatchObject({ total: 1, data: [good] });
    await answer(markRead());
    expect((await answer(getSettings())).feedback).toEqual({ unread: 0 });
    await answer(deleteFeedback(request("/"), at({ id })));
    expect(await stored()).toHaveLength(0);
    vi.unstubAllEnvs();
  });

  it("outlives the demo it came from, and a demo can't pass for the owner", async () => {
    const { id } = await openDemo(REAL);
    vi.stubEnv("OWNER_ADDRESS", REAL);
    await answer(give(request("/", good)), 201);
    await answer(readFeedback(request("/")), 404);
    vi.unstubAllEnvs();
    await prisma.user.delete({ where: { id } });
    expect(await stored()).toHaveLength(1);
  });
});
