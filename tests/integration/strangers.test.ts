import { globSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createUser, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({
  default: () => () => new Response(null),
  getServerSession: async () => session.user && session,
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined }),
}));

setUpTestWorld();

/** Every request the site answers, found by itself so that a new one is never forgotten. */
const ROUTES = globSync("app/**/route.ts").sort();
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
/** What works without signing in. Anything else has to refuse. */
const OPEN = [
  "app/api/auth/[...nextauth]/route.ts",
  "app/api/auth/email/route.ts",
  "app/api/auth/nonce/route.ts",
  "app/api/famous/[id]/route.ts",
  "app/api/famous/moves/route.ts",
  "app/api/famous/route.ts",
  "app/api/market/categories/[id]/route.ts",
  "app/api/newsletter/unsubscribe/route.ts",
  "app/api/market/coins/[id]/details/route.ts",
  "app/api/market/coins/[id]/history/route.ts",
  "app/api/market/coins/[id]/preview/route.ts",
  "app/api/market/coins/[id]/price/route.ts",
  "app/api/market/coins/[id]/route.ts",
  "app/api/market/coins/[id]/safety/route.ts",
  "app/api/market/coins/[id]/regular/route.ts",
  "app/api/market/coins/[id]/bumps/route.ts",
  "app/api/market/coins/[id]/file/route.ts",
  "app/api/market/coins/[id]/since/route.ts",
  "app/api/market/fees/route.ts",
  "app/api/market/logos/[id]/route.ts",
  "app/api/market/route.ts",
  "app/api/market/rates/route.ts",
  "app/api/shared/route.ts",
  "app/api/market/records/route.ts",
  "app/api/market/halving/route.ts",
  "app/api/market/staking/route.ts",
  "app/api/market/months/route.ts",
  "app/api/market/mining/route.ts",
  "app/api/market/on-this-day/route.ts",
  "app/api/market/supplies/route.ts",
  "app/api/market/mood/route.ts",
  "app/api/market/bitcoin-share/route.ts",
  "app/api/market/stablecoins/route.ts",
  "app/api/market/today/route.ts",
  "app/api/market/transaction/route.ts",
  "app/api/market/trends/route.ts",
  "app/api/visits/count/route.ts",
  "app/embed/[coin]/route.ts",
];
/** These have a password or a signature of their own. */
const FOR_MACHINES = ["app/api/cron/alerts/route.ts", "app/api/webhooks/alchemy/route.ts"];

const SECRET = "only-the-owner-knows";
const DAY = new Date("2026-01-05");

/** Somebody with one of everything. */
async function createOwner() {
  const { id: userId, walletId, portfolioId } = await createUser();
  await prisma.wallet.update({ where: { id: walletId }, data: { label: `${SECRET} wallet` } });
  await prisma.portfolio.update({
    where: { id: portfolioId },
    data: { name: `${SECRET} portfolio` },
  });
  const byHand = await prisma.portfolio.create({ data: { userId, name: `${SECRET} by hand` } });
  const coin = { contract: LINK, name: `${SECRET} coin`, symbol: "LINK", balance: "5" };
  const token = await prisma.asset.create({ data: { ...coin, portfolioId: byHand.id } });
  await prisma.asset.create({ data: { ...coin, walletId } });
  const alert = await prisma.alert.create({
    data: { userId, type: "PRICE_ABOVE", contract: LINK, name: SECRET, threshold: 5 },
  });
  const notification = await prisma.notification.create({
    data: { userId, title: SECRET, message: SECRET },
  });
  const purchase = await prisma.purchase.create({
    data: {
      userId,
      contract: LINK,
      boughtOn: DAY,
      amount: 3,
      paidUsd: 7,
      place: SECRET,
      portfolioId: byHand.id,
    },
  });
  const move = await prisma.move.create({
    data: { userId, contract: LINK, movedOn: DAY, amount: 1, from: SECRET, to: `${SECRET} 2` },
  });
  const plan = await prisma.buyingPlan.create({
    data: {
      userId,
      contract: LINK,
      name: SECRET,
      usd: 10,
      every: "week",
      startsAt: new Date("2030-01-01"),
      nextAt: new Date("2030-01-01"),
    },
  });
  const step = await prisma.sellStep.create({
    data: { userId, contract: LINK, name: SECRET, symbol: SECRET, price: 900, amount: 1 },
  });
  const debt = { coins: 1, amount: 900, limit: 80, warnAt: 20 };
  const loan = await prisma.watchedLoan.create({
    data: { userId, contract: LINK, name: SECRET, symbol: SECRET, ...debt },
  });
  await prisma.note.create({ data: { userId, contract: LINK, text: SECRET } });
  return {
    userId,
    ids: {
      wallets: walletId,
      portfolios: byHand.id,
      tokens: token.id,
      alerts: alert.id,
      notifications: notification.id,
      purchases: purchase.id,
      moves: move.id,
      plans: plan.id,
      "sell-steps": step.id,
      loans: loan.id,
    } as Record<string, string>,
  };
}

/** All that is stored about someone, to compare with later. */
const everythingOf = async (userId: string) =>
  JSON.stringify(
    await prisma.user.findUnique({
      where: { id: userId },
      include: {
        portfolios: { include: { assets: true, wallets: { select: { id: true } } } },
        wallets: { include: { assets: true, values: true } },
        alerts: true,
        notifications: true,
        purchases: true,
        moves: true,
        notes: true,
        buyingPlans: true,
        sellSteps: true,
        loans: true,
        targets: true,
        marketPicks: true,
        pushDevices: true,
        snapshots: true,
        arrivals: true,
      },
    })
  );

/** Fill in someone's ids wherever a path has room for one. */
function paramsFor(route: string, ids: Record<string, string>) {
  const parts = route.split("/");
  return Object.fromEntries(
    parts.flatMap((part, i) => {
      const name = part.match(/^\[(\w+)\]$/)?.[1];
      return name ? [[name, name === "contract" ? LINK : (ids[parts[i - 1]] ?? LINK)]] : [];
    })
  );
}

async function call(route: string, method: string, ids: Record<string, string>) {
  const handler = (await import(/* @vite-ignore */ `../../${route}`))[method];
  if (!handler) return null;
  const query = new URLSearchParams({
    portfolioId: ids.portfolios,
    walletId: ids.wallets,
    contract: LINK,
    id: ids.purchases,
  });
  const body = {
    ...Object.fromEntries(Object.entries(ids).map(([kind, id]) => [`${kind.slice(0, -1)}Id`, id])),
    ids: Object.values(ids),
    id: ids.notifications,
    contract: LINK,
    name: "mine now",
    label: "mine now",
    text: "mine now",
    amount: "1",
    paidUsd: "1",
    boughtOn: "2026-01-06",
    movedOn: "2026-01-06",
    from: "a",
    to: "b",
    kind: "BUY",
    type: "PRICE_BELOW",
    threshold: 1,
    isActive: false,
    isSynced: false,
    read: true,
    confirm: true,
  };
  const request = new NextRequest(`https://nexus.test/?${query}`, {
    method,
    ...(method === "GET" ? {} : { body: JSON.stringify(body) }),
  });
  const res: Response = await handler(request, {
    params: Promise.resolve(paramsFor(route, ids)),
  });
  return { status: res.status, text: await res.text() };
}

describe("someone else's data", () => {
  let owner: Awaited<ReturnType<typeof createOwner>>;
  beforeEach(async () => {
    vi.stubEnv("NEXTAUTH_SECRET", "only-for-tests-only-for-tests-only");
    vi.stubEnv("CRON_SECRET", "cron-password");
    vi.stubEnv("ALCHEMY_WEBHOOK_SIGNING_KEY", "sign-key");
    vi.stubEnv("ALCHEMY_AUTH_TOKEN", "dashboard-token");
    owner = await createOwner();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("is found by this test in the first place", async () => {
    session.user = { id: owner.userId, isDemo: false };
    for (const route of [
      "portfolios",
      "wallets",
      "notes",
      "purchases",
      "backup",
      "notifications",
    ]) {
      const res = await call(`app/api/${route}/route.ts`, "GET", owner.ids);
      expect(res?.text, route).toContain(SECRET);
    }
  });

  it.each(ROUTES.filter((r) => !FOR_MACHINES.includes(r)))("stays theirs in %s", async (route) => {
    const before = await everythingOf(owner.userId);
    for (const method of METHODS) {
      // A new one each time, as one of the requests deletes the account.
      await prisma.user.deleteMany({ where: { id: { not: owner.userId } } });
      const stranger = await createUser("0x4444444444444444444444444444444444444444");
      session.user = { id: stranger.id, isDemo: false };
      const res = await call(route, method, owner.ids);
      if (!res) continue;
      expect(res.text, `${method} shows it`).not.toContain(SECRET);
      expect(res.status, `${method} ${res.text}`).not.toBe(500);
    }
    expect(await everythingOf(owner.userId)).toBe(before);
  });

  it.each(OPEN)("isn't shown to visitors by %s", async (route) => {
    session.user = null;
    for (const method of METHODS) {
      const res = await call(route, method, owner.ids);
      if (!res) continue;
      expect(res.text, method).not.toContain(SECRET);
      expect(res.status, `${method} ${res.text}`).not.toBe(500);
    }
  });

  it.each(ROUTES.filter((r) => !OPEN.includes(r)))("needs signing in for %s", async (route) => {
    const before = await everythingOf(owner.userId);
    session.user = null;
    for (const method of METHODS) {
      const res = await call(route, method, owner.ids);
      if (res) expect(res.status, method).toBe(401);
    }
    expect(await everythingOf(owner.userId)).toBe(before);
  });
});
