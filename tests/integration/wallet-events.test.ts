import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer } from "../support/http";
import {
  allowSync,
  createUser,
  fake,
  LINK,
  setUpTestWorld,
  tokens,
  WALLET,
} from "../support/setup";

import { POST } from "@/app/api/webhooks/alchemy/route";
import { syncWallet } from "@/lib/portfolio";
import { forgetKeys, syncMoved, watchWallets } from "@/lib/wallet-events";

setUpTestWorld();

const OTHER = "0x2222222222222222222222222222222222222222";
const HOOK = "https://nexus.test/api/webhooks/alchemy";
let walletId: string;

const message = (id: string, extra = {}) => ({
  webhookId: "wh_1",
  id,
  createdAt: "2026-12-28T00:00:00.000Z",
  type: "ADDRESS_ACTIVITY",
  event: {
    network: "ETH_MAINNET",
    activity: [{ fromAddress: OTHER, toAddress: WALLET.toUpperCase().replace("0X", "0x") }],
  },
  ...extra,
});
function send(content: unknown, { key = "sign-key", status = 200 } = {}) {
  const body = typeof content === "string" ? content : JSON.stringify(content);
  const signature = createHmac("sha256", key).update(body).digest("hex");
  const headers = { "x-alchemy-signature": signature };
  return answer(POST(new NextRequest(HOOK, { method: "POST", body, headers })), status);
}

beforeEach(async () => {
  await prisma.quietAddress.deleteMany();
  forgetKeys();
  fake.state.madeWebhooks = {};
  fake.state.refusedWebhooks = [];
  fake.state.watched = new Set(["0x9999999999999999999999999999999999999999"]);
  fake.state.wallets[WALLET] = { eth: tokens(2), tokens: {} };
  fake.state.prices = { native: { usd: 1000, change24h: 0 }, [LINK]: { usd: 8, change24h: 0 } };
  ({ walletId } = await createUser());
  await syncWallet(walletId);
  await allowSync(walletId);
  process.env.ALCHEMY_AUTH_TOKEN = "dashboard-token";
  process.env.ALCHEMY_WEBHOOK_SIGNING_KEY = "sign-key";
});
afterEach(() => {
  delete process.env.ALCHEMY_AUTH_TOKEN;
  delete process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
});

it("reads a wallet again when Alchemy says that something moved", async () => {
  fake.state.wallets[WALLET].eth = tokens(3);
  expect(await send(message("one"))).toEqual({ status: "ok" });
  await vi.waitFor(async () => expect(await prisma.arrival.count()).toBe(1));
  expect(await prisma.arrival.findFirst()).toMatchObject({ contract: "native", valueUsd: 1000 });

  // Once more changes nothing, not even a look.
  await allowSync(walletId);
  fake.state.wallets[WALLET].eth = tokens(4);
  expect(await send(message("one"))).toEqual({ status: "known" });
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(await prisma.arrival.count()).toBe(1);
});

it("only listens to Alchemy", async () => {
  await send(message("one"), { key: "guess", status: 401 });
  const bare = new NextRequest(HOOK, { method: "POST", body: JSON.stringify(message("one")) });
  await answer(POST(bare), 401);
  expect(await send("not json")).toEqual({ status: "nothing to do" });
  expect(await send(message("two", { type: "MINED_TRANSACTION" }))).toMatchObject({
    status: "nothing to do",
  });
  await send("x".repeat(1_000_001), { status: 413 });
  expect(await prisma.attempt.count()).toBe(0);

  delete process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
  await send(message("one"), { status: 404 });
});

const onBase = (id: string) => {
  const { event } = message(id);
  return message(id, { event: { ...event, network: "BASE_MAINNET" } });
};

it("keeps the webhooks it has after moving to another address", async () => {
  const before = process.env.NEXTAUTH_URL;
  process.env.OLD_URL = before;
  process.env.NEXTAUTH_URL = "https://moved.test";
  try {
    await watchWallets();
    const made = Object.values(fake.state.madeWebhooks);
    expect(made.map((w) => w.url)).toEqual([HOOK, HOOK, HOOK, HOOK]);
    expect([...fake.state.watched]).toEqual([WALLET]);
  } finally {
    process.env.NEXTAUTH_URL = before;
    delete process.env.OLD_URL;
  }
});

it("makes a webhook for each other network, and listens to it", async () => {
  await watchWallets();
  const made = fake.state.madeWebhooks;
  expect(Object.keys(made).sort()).toEqual([
    "ARB_MAINNET",
    "BASE_MAINNET",
    "MATIC_MAINNET",
    "OPT_MAINNET",
  ]);
  expect([...made.BASE_MAINNET.watched]).toEqual([WALLET]);
  expect(made.BASE_MAINNET.url).toBe(HOOK);

  // Every webhook signs with a key of its own.
  fake.state.elsewhere = { base: { [WALLET]: { eth: tokens(1), tokens: {} } } };
  expect(await send(onBase("base-1"), { key: "key-of-BASE_MAINNET" })).toEqual({ status: "ok" });
  await vi.waitFor(async () =>
    expect(await prisma.asset.findFirst({ where: { chainId: 8453 } })).toMatchObject({
      contract: "native",
    })
  );
  await send(onBase("base-2"), { key: "guess", status: 401 });
  const sepolia = message("test", { event: { network: "ETH_SEPOLIA", activity: [] } });
  expect(await send(sepolia)).toEqual({ status: "nothing to do" });

  // The next time there is nothing to make, only a list to keep right.
  await prisma.wallet.deleteMany();
  await watchWallets();
  expect([...made.BASE_MAINNET.watched]).toEqual([]);
  expect(Object.keys(fake.state.madeWebhooks)).toHaveLength(4);
});

it("hardly asks Alchemy anything because of messages with a wrong signature", async () => {
  await send(message("one"), { key: "guess", status: 401 });
  // Would fail if it were asked.
  process.env.ALCHEMY_AUTH_TOKEN = "wrong";
  await send(message("one"), { key: "guess", status: 401 });
  forgetKeys();
  await send(message("one"), { key: "guess", status: 503 });
  expect(await send(message("one"))).toEqual({ status: "ok" });
});

it("keeps watching the other networks when one can't be", async () => {
  fake.state.refusedWebhooks = ["BASE_MAINNET"];
  await expect(watchWallets()).rejects.toThrow("Base: Alchemy's dashboard answered HTTP 400");
  expect([...fake.state.watched]).toEqual([WALLET]);
  expect([...fake.state.madeWebhooks.ARB_MAINNET.watched]).toEqual([WALLET]);
  // It waits a while before it tries that again.
  await watchWallets();
  expect(fake.state.madeWebhooks.BASE_MAINNET).toBeUndefined();
});

it("looks a second time when the node is behind", async () => {
  const looking = syncMoved([WALLET], 300);
  await new Promise((resolve) => setTimeout(resolve, 200));
  expect(await prisma.arrival.count()).toBe(0);
  fake.state.wallets[WALLET].eth = tokens(3);
  await allowSync(walletId);
  await looking;
  expect(await prisma.arrival.count()).toBe(1);
});

it("keeps the list of watched wallets the same as those that are followed", async () => {
  const demo = await prisma.user.create({ data: { isDemo: true } });
  await prisma.portfolio.create({
    data: {
      user: { connect: { id: demo.id } },
      name: "Demo",
      isSynced: true,
      wallets: { create: { userId: demo.id, address: OTHER } },
    },
  });
  await watchWallets();
  expect([...fake.state.watched]).toEqual([WALLET]);

  await prisma.wallet.deleteMany();
  await watchWallets();
  expect([...fake.state.watched]).toEqual([]);

  process.env.ALCHEMY_AUTH_TOKEN = "wrong";
  await expect(watchWallets()).rejects.toThrow("HTTP 401");
});

it("lets go of a wallet where too much moves", async () => {
  await watchWallets();
  await syncMoved([WALLET], 0);
  await prisma.attempt.updateMany({ data: { count: 200 } });
  await syncMoved([WALLET], 0);
  expect([...fake.state.watched]).toEqual([]);
  await prisma.quietAddress.updateMany({ data: { until: new Date(0) } });
  await watchWallets();
  expect([...fake.state.watched]).toEqual([WALLET]);
});
