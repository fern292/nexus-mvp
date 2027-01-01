import { describe, expect, it } from "vitest";
import { checkAlerts } from "@/lib/alert-checker";
import { forgetRates } from "@/lib/exchange-rates";
import { runScheduledCheck } from "@/lib/cron";
import { checkEveryAlert } from "@/lib/total-alerts";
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

  it("watches a price in another currency at today's rate, and not without one", async () => {
    const id = await userWithLinkAlert();
    forgetRates();
    // A dollar is 0.90 euros here, so $11 isn't 10 euros yet.
    await prisma.alert.updateMany({ data: { currency: "EUR" } });
    setPrice(11);
    fake.state.ratesDown = true;
    expect(await checkAlerts(id)).toMatchObject({ triggered: [], unknown: 1 });
    fake.state.ratesDown = false;
    await prisma.marketData.deleteMany({ where: { key: "rates" } });
    expect(await checkAlerts(id)).toMatchObject({ triggered: [], unknown: 0 });
    setPrice(12);
    expect((await checkAlerts(id)).triggered).toHaveLength(1);
    expect(await prisma.notification.findFirst()).toMatchObject({
      title: "Chainlink is above €10.00",
      message: "Chainlink is at €10.80. Your alert was set for above €10.00.",
    });
  });

  it("goes by what its own owner paid on average, and needs a purchase for that", async () => {
    const id = await userWithLinkAlert();
    await prisma.alert.updateMany({ data: { type: "COST_ABOVE", threshold: "20" } });
    const other = await createUser("0x2222222222222222222222222222222222222222");
    const buy = (userId: string, amount: number, paidUsd: number) =>
      prisma.purchase.create({
        data: { userId, contract: LINK, kind: "BUY", boughtOn: new Date(0), amount, paidUsd },
      });
    // Someone else's cheap coins don't count.
    await buy(other.id, 10, 10);
    setPrice(11);
    expect(await checkAlerts()).toMatchObject({ triggered: [], unknown: 0 });

    // 10 for $8 and 10 for $10, so $9 on average.
    await buy(id, 10, 80);
    await buy(id, 10, 100);
    setPrice(10.7);
    expect((await checkAlerts()).triggered).toHaveLength(0);
    setPrice(10.9);
    expect((await checkAlerts()).triggered).toHaveLength(1);
    expect((await checkAlerts()).triggered).toHaveLength(0);
    expect(await prisma.notification.findFirst()).toMatchObject({
      userId: id,
      title: "Chainlink is 21.1% above what you paid",
      message: "Chainlink is at $10.90, 21.1% above what you paid on average.",
    });
  });

  it("tells once about the highest price in a year, until the price has been back", async () => {
    const id = await userWithLinkAlert();
    await prisma.alert.updateMany({ data: { type: "YEAR_HIGH", threshold: null } });
    const at = async (usd: number) => {
      fake.state.prices[LINK] = { usd, change24h: 0, past: 20 };
      return (await checkAlerts(id)).triggered.map((t) => t.message);
    };
    expect(await at(19)).toEqual([]);
    expect(await at(21)).toEqual([
      "Chainlink is at $21.00. In the year before, its highest price was $20.00.",
    ]);
    // Up and down near the top is no news.
    expect(await at(19.5)).toEqual([]);
    expect(await at(22)).toEqual([]);
    expect(await at(15)).toEqual([]);
    expect(await at(22)).toHaveLength(1);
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
    const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    await prisma.user.updateMany({
      where: { id: oldDemo.id },
      data: { createdAt: daysAgo(7.01) },
    });
    await prisma.user.updateMany({
      where: { id: newDemo.id },
      data: { createdAt: daysAgo(6.9) },
    });
    // From when a demo was there for a day, and nothing was kept about what it started with.
    await prisma.user.create({ data: { isDemo: true, createdAt: daysAgo(1.1) } });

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

describe("alerts about all coins together", () => {
  // Prices are only asked for again once they are a minute old.
  const setDay = async (change24h: number) => {
    fake.state.prices = { [LINK]: { usd: 8, change24h } };
    await prisma.asset.updateMany({ data: { priceUpdatedAt: new Date(0) } });
  };
  const watchTotal = async () => {
    fake.state.wallets[WALLET] = { eth: tokens(0), tokens: { [LINK]: tokens(10) } };
    fake.state.prices = { [LINK]: { usd: 8, change24h: 0 } };
    const { id, walletId } = await createUser();
    await syncWallet(walletId);
    await prisma.alert.create({ data: { userId: id, type: "TOTAL_DROP", threshold: "10" } });
    return id;
  };

  it("fire once per fall, and again only after the total came back a little", async () => {
    const id = await watchTotal();
    expect(await checkEveryAlert(id)).toMatchObject({ checked: 1, triggered: [], unknown: 0 });
    for (const [day, fired] of [
      [-20, 1],
      [-20, 0],
      [-9.5, 0],
      [-10.5, 0],
      [-3, 0],
      [-20, 1],
    ]) {
      await setDay(day);
      expect((await checkEveryAlert(id)).triggered).toHaveLength(fired);
    }
    const [first] = await prisma.notification.findMany();
    expect(first).toMatchObject({
      title: "Your coins fell 20.0% in a day",
      message: "Together they are worth $80.00 now, $20.00 less than 24 hours ago.",
    });
  });

  it("don't guess while prices are missing, and are part of the scheduled check", async () => {
    const id = await watchTotal();
    fake.state.pricesDown = true;
    await prisma.asset.updateMany({ data: { change24h: -50, priceUpdatedAt: new Date(0) } });
    expect(await checkEveryAlert(id)).toMatchObject({ unknown: 1, triggered: [] });
    fake.state.pricesDown = false;
    await setDay(-20);
    expect((await runScheduledCheck()).alerts.triggered).toHaveLength(1);
  });
});

describe("milestones", () => {
  const setPrice = async (usd: number) => {
    fake.state.prices = { [LINK]: { usd, change24h: 0 } };
    await prisma.asset.updateMany({ data: { priceUpdatedAt: new Date(0) } });
  };
  const watch = async () => {
    fake.state.wallets[WALLET] = { eth: tokens(0), tokens: { [LINK]: tokens(10) } };
    fake.state.prices = { [LINK]: { usd: 30, change24h: 0 } };
    const { id, walletId } = await createUser();
    await syncWallet(walletId);
    const alert = await prisma.alert.create({ data: { userId: id, type: "TOTAL_ROUND" } });
    return { id, alertId: alert.id };
  };

  it("only look the first time, and tell about each round number once", async () => {
    const { id } = await watch();
    for (const [price, fired] of [
      [30, 0],
      [49, 0],
      [51, 1],
      [51, 0],
      [20, 0],
      [52, 0],
      [300, 1],
    ]) {
      await setPrice(price);
      expect((await checkEveryAlert(id)).triggered, `at ${price}`).toHaveLength(fired);
    }
    const notices = await prisma.notification.findMany({ orderBy: { createdAt: "asc" } });
    expect(notices.map((n) => n.title)).toEqual([
      "Your coins passed $500.00",
      "Your coins passed $2,500.00",
    ]);
    expect(notices[0].message).toBe(
      "Together they are worth $510.00 now. The next round number is $1,000.00."
    );
  });

  it("send one message when two checks run at once, and none while prices are missing", async () => {
    const { id, alertId } = await watch();
    await checkEveryAlert(id);
    await setPrice(60);
    await Promise.all([checkEveryAlert(id), checkEveryAlert(id)]);
    expect(await prisma.notification.count()).toBe(1);
    fake.state.pricesDown = true;
    await prisma.asset.updateMany({ data: { priceUpdatedAt: new Date(0) } });
    expect(await checkEveryAlert(id)).toMatchObject({ unknown: 1, triggered: [] });
    fake.state.pricesDown = false;
    await prisma.alert.update({ where: { id: alertId }, data: { isActive: false } });
    await setPrice(500);
    expect((await runScheduledCheck()).alerts.triggered).toHaveLength(0);
  });
});
