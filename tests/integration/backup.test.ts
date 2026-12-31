import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { createDemoUser } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { createUser, DEMO_ADDRESS, LINK, setUpTestWorld, WALLET } from "../support/setup";

type User = { id: string; address: string; isDemo: boolean };
const session = vi.hoisted(() => ({ user: null as null | User }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as download, POST as restore } from "@/app/api/backup/route";

setUpTestWorld();

const OTHER = "0x4444444444444444444444444444444444444444";
const post = (backup: unknown, replace?: boolean) =>
  restore(
    new NextRequest("https://nexus.test/api/backup", {
      method: "POST",
      body: JSON.stringify({ backup, replace }),
    })
  );
const asUser = (id: string, address: string, isDemo = false) => {
  session.user = { id, address, isDemo };
};
/** Without the moment it was made, which is always another. */
async function backUp() {
  const { madeAt, ...rest } = await (await download()).json();
  expect(madeAt).toMatch(/^20/);
  return rest;
}

async function openDemo(address = DEMO_ADDRESS) {
  const { id } = await createDemoUser(address);
  asUser(id, address, true);
  return id;
}

it("brings everything back as it was, also in another demo", async () => {
  const id = await openDemo();
  await prisma.target.create({ data: { userId: id, contract: LINK, percent: 40 } });
  await prisma.purchase.create({
    data: {
      userId: id,
      contract: LINK,
      boughtOn: new Date("2026-02-03"),
      amount: 0.0000001,
      paidUsd: 1.5,
      paid: 1.2,
      currency: "EUR",
      place: "Coinbase",
    },
  });
  await prisma.move.create({
    data: {
      userId: id,
      contract: LINK,
      movedOn: new Date("2026-02-05"),
      amount: 2,
      from: "Coinbase",
      to: "Ledger",
    },
  });
  const plan = { contract: LINK, name: "Chainlink", usd: 50, every: "month" };
  const startsAt = new Date("2026-01-31T09:00:00Z");
  await prisma.buyingPlan.create({ data: { ...plan, userId: id, startsAt, nextAt: startsAt } });
  const step = { contract: LINK, name: "Chainlink", symbol: "LINK", price: 90, amount: 2 };
  await prisma.sellStep.create({ data: { ...step, userId: id, toldAt: startsAt } });
  const loan = { contract: LINK, name: "Chainlink", symbol: "LINK", coins: 9, amount: 20 };
  await prisma.watchedLoan.create({ data: { ...loan, limit: 80, warnAt: 30, userId: id } });
  await prisma.wallet.updateMany({ where: { userId: id }, data: { keeper: "device" } });
  await prisma.portfolio.updateMany({ where: { userId: id }, data: { keeper: "exchange" } });
  const backup = await backUp();
  expect(backup.wallets[0].keeper).toBe("device");
  expect(backup.portfolios[0].keeper).toBe("exchange");
  expect(backup.loans).toEqual([{ ...loan, limit: 80, warnAt: 30 }]);
  expect(backup.sells).toEqual([{ ...step, toldAt: startsAt.toISOString() }]);
  expect(backup.moves).toHaveLength(1);
  expect(backup.plans).toEqual([{ ...plan, startsAt: startsAt.toISOString() }]);
  expect(backup.goal).toMatchObject({ isReached: false });
  expect(backup.trades.length).toBeGreaterThan(5);
  expect(backup.alerts.length).toBeGreaterThan(1);
  expect(JSON.stringify(backup)).not.toContain(id);

  await prisma.portfolio.deleteMany({ where: { userId: id } });
  await prisma.purchase.deleteMany({ where: { userId: id } });
  expect((await post(backup)).status).toBe(200);
  expect(await prisma.purchase.count({ where: { userId: id } })).toBe(0);
  expect((await post(backup, true)).status).toBe(200);
  const again = await backUp();
  // Today's value is written down again.
  const noValues = { history: [], walletHistory: [] };
  expect({ ...again, ...noValues }).toEqual({ ...backup, ...noValues });
  expect(backup.walletHistory.length).toBeGreaterThan(100);
  expect(again.walletHistory.length).toBeGreaterThanOrEqual(backup.walletHistory.length);
  expect(again.history.length).toBeGreaterThanOrEqual(backup.history.length);

  // A file from before there were moves and goals.
  const old = {
    ...backup,
    moves: undefined,
    walletHistory: undefined,
    goal: undefined,
    plans: undefined,
    sells: undefined,
    loans: undefined,
  };
  expect((await post(old, true)).status).toBe(200);
  expect(await backUp()).toMatchObject({ moves: [], goal: null, plans: [], sells: [], loans: [] });

  await openDemo(OTHER);
  expect((await post(backup, true)).status).toBe(200);
  const moved = await backUp();
  expect(moved.trades).toEqual(backup.trades);
  expect(moved.wallets.find((w: { isPrimary: boolean }) => w.isPrimary).address).toBe(OTHER);
});

it("refuses files that are damaged or from somewhere else, and changes nothing", async () => {
  await openDemo();
  const demo = await backUp();
  const { id } = await createUser();
  asUser(id, WALLET);
  const own = await backUp();
  const trade = {
    contract: LINK,
    kind: "BUY",
    boughtOn: "2026-02-03",
    amount: 1,
    paidUsd: 2,
    isReward: false,
    spentAs: null,
    place: null,
    portfolio: 0,
  };
  expect((await post({ ...own, trades: [trade] })).status).toBe(200);
  const bad: unknown[] = [
    null,
    [],
    { hello: 1 },
    demo,
    { ...own, version: 99 },
    { ...own, portfolios: [] },
    { ...own, portfolios: [own.portfolios[0], own.portfolios[0]] },
    { ...own, wallets: [{ address: "0x12" }] },
    { ...own, wallets: undefined },
    { ...own, goal: { usd: -1, by: null } },
    { ...own, goal: 5 },
    { ...own, plans: [{ contract: LINK, name: "", usd: 5, every: "day", startsAt: "2026-01-01" }] },
    {
      ...own,
      plans: [{ contract: LINK, name: "", usd: 5, every: "week", startsAt: "0001-01-01" }],
    },
    { ...own, loans: [{ contract: LINK, name: "", symbol: "", coins: 1, amount: 1, limit: 0 }] },
    { ...own, sells: [{ contract: LINK, name: "", symbol: "", price: 0, amount: 1 }] },
    { ...own, sells: [{ contract: LINK, name: "", symbol: "", price: 1, amount: 1, toldAt: 5 }] },
    { ...own, trades: [{ ...trade, portfolio: 7 }] },
    { ...own, trades: [{ ...trade, contract: "../../evil" }] },
    { ...own, trades: [{ ...trade, amount: -1 }] },
    { ...own, trades: [{ ...trade, amount: "1" }] },
    { ...own, targets: [{ contract: LINK, percent: 101 }] },
    { ...own, history: [{ at: "2999-01-01", totalUsd: "1", portfolio: null }] },
    { ...own, walletHistory: [{ at: "2025-01-01", totalUsd: "1", wallet: `0x${"9".repeat(40)}` }] },
    { ...own, alerts: Array(51).fill({ type: "NEW_ASSET" }) },
  ];
  for (const file of bad) {
    await prisma.attempt.deleteMany();
    expect((await post(file, true)).status, JSON.stringify(file)?.slice(0, 200)).toBe(400);
  }
  expect(await backUp()).toEqual(own);
});
