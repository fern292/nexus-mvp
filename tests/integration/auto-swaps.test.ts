import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { runScheduledCheck } from "@/lib/cron";
import { makeBackup, readBackup } from "@/lib/backup";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isDemo: boolean; address: string },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { PATCH as changeWallet } from "@/app/api/wallets/[id]/route";
import { GET as readHistory } from "@/app/api/wallets/[id]/history/route";
import { GET as listWallets } from "@/app/api/wallets/route";
import { POST as importTrades } from "@/app/api/purchases/import/route";

setUpTestWorld();

const DAY_MS = 86_400_000;
const POOL = "0x00000000000000000000000000000000000000cc";
const dayText = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * DAY_MS).toISOString().slice(0, 10);

/** ETH that was given for LINK. */
function swap(n: number, daysAgo: number, link = 200) {
  const about = {
    blockNum: `0x${n.toString(16)}`,
    hash: `0x${n}`,
    metadata: { blockTimestamp: `${dayText(daysAgo)}T10:00:00.000Z` },
  };
  const move = (from: string, to: string, amount: number, address: string | null) => ({
    ...about,
    from,
    to,
    category: address ? "erc20" : "external",
    rawContract: { value: `0x${tokens(amount).toString(16)}`, address, decimal: "0x12" },
  });
  return [move(WALLET, POOL, 1, null), move(POOL, WALLET, link, LINK)];
}

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false, address: WALLET };
  process.env.ALCHEMY_API_KEY = "secret-key";
  fake.state.prices = {
    native: { usd: 1600, change24h: 0, days: 900 },
    // Coins of the list are priced by their id.
    "coingecko:chainlink": { usd: 8, change24h: 0, days: 900 },
  };
});
afterEach(() => {
  delete process.env.ALCHEMY_API_KEY;
});

const set = (writesSwaps: unknown, status = 200) =>
  answer(
    changeWallet(request("/", { writesSwaps }), { params: Promise.resolve({ id: user.walletId }) }),
    status
  );
const check = async () => {
  await prisma.wallet.updateMany({ data: { swapsCheckedAt: null } });
  return (await runScheduledCheck()).swapsAdded;
};
/** As if it was switched on some days ago. */
const since = (daysAgo: number) =>
  prisma.wallet.update({
    where: { id: user.walletId },
    data: { swapsUntil: new Date(dayText(daysAgo)) },
  });
const doneUntil = async () =>
  (await prisma.wallet.findUniqueOrThrow({ where: { id: user.walletId } })).swapsUntil
    ?.toISOString()
    .slice(0, 10);
const written = async () =>
  (await prisma.purchase.findMany({ orderBy: [{ boughtOn: "asc" }, { kind: "desc" }] })).map(
    (p) =>
      `${p.boughtOn.toISOString().slice(0, 10)} ${p.kind} ${p.contract} ${p.amount} $${p.paidUsd}`
  );
const isOn = async () => (await answer(listWallets())).data[0].writesSwaps;

it("writes down the swaps of days that are over, once", async () => {
  // Before it was switched on, on the two days after, and today.
  fake.state.transfers = [...swap(8, 0), ...swap(7, 1), ...swap(6, 2, 100), ...swap(5, 5)];
  expect(await check()).toBe(0);
  expect(await isOn()).toBe(false);
  await set("yes", 400);
  await set(true);
  expect(await isOn()).toBe(true);
  // Nothing of before that day, and today isn't over.
  expect(await check()).toBe(0);

  await since(3);
  expect(await check()).toBe(4);
  // The stand-in halves prices of more than 48 hours ago, which noon of that day may be by now.
  const part = Date.now() - Date.parse(`${dayText(2)}T12:00:00Z`) > 2 * DAY_MS ? 0.5 : 1;
  const all = [
    `${dayText(2)} SELL native 1 $${1600 * part}`,
    `${dayText(2)} BUY ${LINK} 100 $${800 * part}`,
    `${dayText(1)} SELL native 1 $1600`,
    `${dayText(1)} BUY ${LINK} 200 $1600`,
  ];
  expect(await written()).toEqual(all);
  expect(await doneUntil()).toBe(dayText(1));
  const [told] = await prisma.notification.findMany();
  expect(told).toMatchObject({ title: "Swaps written down" });
  expect(told.message).toMatch(/^Traded in .+: .*LINK.*\. It's under Purchases and sales\.$/);

  // One that was deleted since doesn't come back.
  await prisma.purchase.deleteMany({ where: { kind: "SELL" } });
  expect(await check()).toBe(0);
  expect(await prisma.purchase.count()).toBe(2);
});

it("doesn't count what someone brought in by hand", async () => {
  fake.state.transfers = swap(7, 1);
  const { data } = await answer(
    readHistory(request("/"), { params: Promise.resolve({ id: user.walletId }) }),
    200
  );
  await answer(importTrades(request("/", { trades: data.trades, save: true })), 200);
  await set(true);
  await since(3);
  expect(await check()).toBe(0);
  expect(await prisma.purchase.count()).toBe(2);
  expect(await prisma.notification.count()).toBe(0);
});

it("waits some days for a network that doesn't answer, and tries prices again", async () => {
  fake.state.transfers = swap(7, 1);
  await set(true);
  await since(2);
  fake.state.pricesDown = true;
  expect(await check()).toBe(0);
  expect(await doneUntil()).toBe(dayText(2));
  fake.state.pricesDown = false;

  fake.state.unreachable.add("base");
  expect(await check()).toBe(2);
  expect(await doneUntil()).toBe(dayText(2));
  expect(await check()).toBe(0);
  // Base was away for too long.
  await since(10);
  expect(await check()).toBe(0);
  expect(await doneUntil()).toBe(dayText(4));
  fake.state.unreachable.clear();
  expect(await check()).toBe(0);
  expect(await doneUntil()).toBe(dayText(1));
  expect(await prisma.purchase.count()).toBe(2);
});

it("can be turned off, needs a key, and is in the backup", async () => {
  await set(true);
  const backup = readBackup(
    JSON.parse(JSON.stringify(await makeBackup(session.user!))),
    session.user!
  );
  expect(backup.wallets[0].writesSwaps).toBe(true);
  await set(false);
  expect(await doneUntil()).toBeUndefined();
  delete process.env.ALCHEMY_API_KEY;
  await set(true, 400);
  expect(await isOn()).toBeNull();
});
