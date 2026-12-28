import { describe, expect, it } from "vitest";
import { checkAlerts } from "@/lib/alert-checker";
import { runScheduledCheck } from "@/lib/cron";
import { createDemoUser } from "@/lib/demo-user";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import {
  createUser,
  DEMO_ADDRESS,
  fake,
  LINK,
  tokens,
  setUpTestWorld,
  WALLET,
} from "../support/setup";

setUpTestWorld();

async function userWithLinkAlert() {
  fake.state.wallets[WALLET] = { eth: tokens(0), tokens: { [LINK]: tokens(10) } };
  fake.state.prices = { [LINK]: { usd: 8, change24h: 0 } };
  const { id, walletId } = await createUser();
  await syncWallet(walletId);
  await prisma.alert.create({
    data: {
      userId: id,
      type: "PRICE_ABOVE",
      contract: LINK,
      name: "Chainlink",
      threshold: "10",
    },
  });
  return id;
}

const setPrice = (usd: number) => {
  fake.state.prices[LINK] = { usd, change24h: 0 };
};
const notifications = () => prisma.notification.count();

describe("checkAlerts", () => {
  it("fires once per crossing, then again after the price has been back", async () => {
    const id = await userWithLinkAlert();
    expect((await checkAlerts(id)).triggered).toHaveLength(0);

    setPrice(11);
    expect((await checkAlerts(id)).triggered).toHaveLength(1);
    expect((await checkAlerts(id)).triggered).toHaveLength(0);
    expect(await notifications()).toBe(1);

    setPrice(9);
    await checkAlerts(id);
    setPrice(12);
    expect((await checkAlerts(id)).triggered).toHaveLength(1);
    expect(await notifications()).toBe(2);
  });

  it("sends one notification when two checks overlap", async () => {
    const id = await userWithLinkAlert();
    setPrice(11);
    await Promise.all([checkAlerts(id), checkAlerts(id), checkAlerts(id)]);
    expect(await notifications()).toBe(1);
  });

  it("leaves paused alerts alone and counts tokens without a price", async () => {
    const id = await userWithLinkAlert();
    fake.state.prices = {};
    expect(await checkAlerts(id)).toMatchObject({ checked: 1, unknown: 1 });

    await prisma.alert.updateMany({ data: { isActive: false } });
    setPrice(11);
    expect((await checkAlerts(id)).checked).toBe(0);
  });
});

describe("runScheduledCheck", () => {
  it("syncs wallets, fires alerts and clears out old demo accounts", async () => {
    const id = await userWithLinkAlert();
    await prisma.wallet.updateMany({ data: { syncStartedAt: new Date(0) } });
    fake.state.wallets[WALLET].tokens[LINK] = tokens(25);
    setPrice(11);

    const oldDemo = await createDemoUser(DEMO_ADDRESS);
    const newDemo = await createDemoUser(DEMO_ADDRESS);
    await prisma.user.update({ where: { id: oldDemo.id }, data: { createdAt: new Date(0) } });

    const result = await runScheduledCheck();
    expect(result).toMatchObject({ walletsSynced: 1, walletsFailed: 0 });
    // The alert of the real account, and the one on LINK that every demo starts with.
    expect(result.alerts.triggered.map((t) => t.message)).toHaveLength(2);

    const asset = await prisma.asset.findFirstOrThrow({ where: { wallet: { userId: id } } });
    expect(asset.balance).toBe(tokens(25).toString());
    const left = await prisma.user.findMany({ where: { isDemo: true } });
    expect(left.map((u) => u.id)).toEqual([newDemo.id]);
  });
});
