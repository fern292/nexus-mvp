import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, fake, LINK, tokens, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; address?: string; isDemo: boolean },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as deleteAlert, PUT as updateAlert } from "@/app/api/alerts/[id]/route";
import { GET as listAssets } from "@/app/api/assets/route";
import { GET as cron } from "@/app/api/cron/alerts/route";
import { DELETE as deleteAccount } from "@/app/api/account/route";
import { GET as readEns } from "@/app/api/ens/route";
import { DELETE as deleteNotification } from "@/app/api/notifications/[id]/route";
import { GET as notifications } from "@/app/api/notifications/route";
import { DELETE as removeWallet } from "@/app/api/wallets/[id]/route";
import { GET as listWallets, POST as addWallet } from "@/app/api/wallets/route";

setUpTestWorld();
beforeEach(() => {
  session.user = null;
});

const FRIEND = "0x4444444444444444444444444444444444444444";
const request = (path: string, body?: unknown) =>
  new NextRequest(`https://nexus.test${path}`, {
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });

async function signIn() {
  const user = await createUser();
  session.user = { id: user.id, address: WALLET, isDemo: false };
  return user;
}

it("turns away anyone who isn't signed in, or whose account is gone", async () => {
  expect((await listWallets()).status).toBe(401);
  session.user = { id: "deleted", isDemo: false };
  expect((await listWallets()).status).toBe(401);
  expect((await cron(request("/api/cron/alerts"))).status).toBe(401);
});

describe("wallets", () => {
  it("follows another address, reads it, and stops following it", async () => {
    const user = await signIn();
    fake.state.wallets[FRIEND] = { eth: tokens(1), tokens: {} };
    fake.state.prices = { native: { usd: 1600, change24h: 0 } };

    const added = await addWallet(
      request("/api/wallets", { address: FRIEND, label: "Friend", portfolioId: user.portfolioId })
    );
    expect(added.status).toBe(201);
    const { data } = await (await listWallets()).json();
    expect(data).toHaveLength(2);
    expect(data[1]).toMatchObject({ label: "Friend", isPrimary: false, valueUsd: 1600 });

    const again = await addWallet(
      request("/api/wallets", {
        address: FRIEND.toUpperCase().replace("0X", "0x"),
        portfolioId: user.portfolioId,
      })
    );
    expect(again.status).toBe(409);

    const remove = (id: string) => removeWallet(request("/"), { params: Promise.resolve({ id }) });
    expect((await remove(data[1].id)).status).toBe(200);
    expect(await prisma.asset.count()).toBe(0);
    // Signing in doesn't need the wallet to be followed, so it can go as well.
    expect((await remove(user.walletId)).status).toBe(200);
    expect(await prisma.portfolio.findFirst()).toMatchObject({ isSynced: false });
  });

  it("explains itself when the address isn't one", async () => {
    const { portfolioId } = await signIn();
    const res = await addWallet(request("/api/wallets", { address: "0x123", portfolioId }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain("Bitcoin or Solana address");
  });
});

describe("other people's things", () => {
  it("can't be read, watched, changed or removed", async () => {
    const other = await createUser(FRIEND);
    await prisma.asset.create({
      data: { walletId: other.walletId, contract: LINK, balance: "5", symbol: "LINK" },
    });
    const alert = await prisma.alert.create({
      data: { userId: other.id, type: "PRICE_ABOVE", contract: LINK, threshold: "1" },
    });
    await createUser(WALLET).then((me) => (session.user = { id: me.id, isDemo: false }));

    const list = await listAssets(request(`/api/assets?walletId=${other.walletId}`));
    expect((await list.json()).data).toEqual([]);
    const params = { params: Promise.resolve({ id: alert.id }) };
    expect((await updateAlert(request("/", { isActive: false }), params)).status).toBe(404);
    expect((await deleteAlert(request("/"), params)).status).toBe(404);
    const wallet = { params: Promise.resolve({ id: other.walletId }) };
    expect((await removeWallet(request("/"), wallet)).status).toBe(404);
  });
});

describe("deleting an account", () => {
  it("leaves nothing behind, and nobody else's is touched", async () => {
    const other = await createUser(FRIEND);
    const me = await signIn();
    for (const { id, portfolioId } of [me, other]) {
      const by = { userId: id, contract: LINK };
      const alert = await prisma.alert.create({
        data: { ...by, type: "PRICE_ABOVE", threshold: "1" },
      });
      await prisma.notification.create({
        data: { userId: id, title: "Up", message: "", alertId: alert.id },
      });
      await prisma.purchase.create({
        data: { ...by, portfolioId, boughtOn: new Date("2026-01-02"), amount: 1, paidUsd: 5 },
      });
      await prisma.portfolioSnapshot.create({ data: { userId: id, totalUsd: "5", data: {} } });
      await prisma.pushDevice.create({
        data: { userId: id, endpoint: `https://push.test/${id}`, p256dh: "a", auth: "b" },
      });
    }
    expect((await deleteAccount(request("/", {}))).status).toBe(400);
    expect(await prisma.user.count()).toBe(2);
    expect((await deleteAccount(request("/", { confirm: true }))).status).toBe(200);

    const mine = { where: { userId: me.id } };
    const theirs = { where: { userId: other.id } };
    const count = (q: typeof mine) =>
      Promise.all([
        prisma.wallet.count(q),
        prisma.portfolio.count(q),
        prisma.alert.count(q),
        prisma.notification.count(q),
        prisma.purchase.count(q),
        prisma.portfolioSnapshot.count(q),
        prisma.pushDevice.count(q),
      ]);
    expect((await count(mine)).every((n) => n === 0)).toBe(true);
    expect((await count(theirs)).every((n) => n > 0)).toBe(true);
    // The session is still in the browser, and opens nothing any more.
    expect((await listWallets()).status).toBe(401);
  });
});

it("keeps answers out of caches, and stops a flood of changes", async () => {
  await signIn();
  expect((await listWallets()).headers.get("cache-control")).toBe("private, no-store");
  const change = () => deleteAccount(request("/", {}));
  for (let i = 0; i < 24; i++) await Promise.all(Array.from({ length: 10 }, change));
  expect((await change()).status).toBe(429);
});

it("knows the name of the wallet someone signed in with, when Ethereum can say", async () => {
  await signIn();
  const name = async () => (await (await readEns()).json()).data.name;
  expect(await name()).toBeNull();
  fake.state.names[WALLET] = "someone.eth";
  expect(await name()).toBe("someone.eth");
  fake.state.rpcDown = true;
  expect(await name()).toBeNull();
});

describe("notifications", () => {
  it("can be thrown away one by one, by whoever they are for", async () => {
    const other = await createUser(FRIEND);
    const me = await signIn();
    const alert = await prisma.alert.create({
      data: { userId: me.id, type: "PRICE_ABOVE", contract: LINK, threshold: "1" },
    });
    const tell = (userId: string, title: string) =>
      prisma.notification.create({
        data: { userId, title, message: "", alertId: alert.id },
      });
    const [mine, , theirs] = [
      await tell(me.id, "One"),
      await tell(me.id, "Two"),
      await tell(other.id, "Three"),
    ];
    const remove = async (id: string) =>
      (await deleteNotification(request("/"), { params: Promise.resolve({ id }) })).status;

    expect(await remove(mine.id)).toBe(200);
    // Twice is fine, somebody else's stays where it is.
    expect(await remove(mine.id)).toBe(200);
    await remove(theirs.id);
    expect(await prisma.notification.count({ where: { userId: other.id } })).toBe(1);
    const left = await (await notifications(request("/api/notifications"))).json();
    expect(left).toMatchObject({ unreadCount: 1, data: [{ title: "Two" }] });
    expect(await prisma.alert.count()).toBe(1);

    session.user = null;
    expect(await remove(theirs.id)).toBe(401);
  });
});
