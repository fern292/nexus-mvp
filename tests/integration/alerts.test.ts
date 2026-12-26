import { describe, expect, it, vi } from "vitest";
import { checkAlerts } from "@/lib/alert-checker";
import { runScheduledCheck } from "@/lib/cron";
import { createDemoUser } from "@/lib/demo-user";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { createUser, fake, LINK, tokens, setUpTestWorld, WALLET } from "../support/setup";

setUpTestWorld();

async function userWithLinkAlert(channel: "INAPP" | "DISCORD" | "EMAIL" = "INAPP") {
  fake.state.wallets[WALLET] = { eth: tokens(0), tokens: { [LINK]: tokens(10) } };
  fake.state.prices = { [LINK]: { usd: 8, change24h: 0 } };
  const { id, walletId } = await createUser();
  await syncWallet(walletId);
  const asset = await prisma.asset.findFirstOrThrow({ where: { walletId } });
  await prisma.alert.create({
    data: { userId: id, type: "PRICE_ABOVE", assetId: asset.id, threshold: "10", channel },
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

  it("still shows the alert in the app when Discord refuses it", async () => {
    const id = await userWithLinkAlert("DISCORD");
    const webhook = "https://discord.com/api/webhooks/1/abc";
    await prisma.user.update({ where: { id }, data: { discordWebhookUrl: webhook } });
    setPrice(11);

    const realFetch = globalThis.fetch;
    const sent: string[] = [];
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      if (String(input) !== webhook) return realFetch(input, init);
      sent.push(String(init?.body));
      return new Response(null, { status: 404 });
    });
    await checkAlerts(id);
    spy.mockRestore();

    expect(sent).toHaveLength(1);
    expect(sent[0]).toContain("Chainlink is above $10.00");
    const [saved] = await prisma.notification.findMany();
    expect(saved.metadata).toEqual({ deliveryError: "Discord refused it." });
  });
});

describe("runScheduledCheck", () => {
  it("syncs wallets, fires alerts and clears out old demo accounts", async () => {
    const id = await userWithLinkAlert();
    await prisma.wallet.updateMany({ data: { syncStartedAt: new Date(0) } });
    fake.state.wallets[WALLET].tokens[LINK] = tokens(25);
    setPrice(11);

    const oldDemo = await createDemoUser();
    const newDemo = await createDemoUser();
    await prisma.user.update({ where: { id: oldDemo.id }, data: { createdAt: new Date(0) } });

    const result = await runScheduledCheck();
    expect(result).toMatchObject({ walletsSynced: 1, walletsFailed: 0 });
    expect(result.alerts.triggered).toHaveLength(1);

    const asset = await prisma.asset.findFirstOrThrow({ where: { wallet: { userId: id } } });
    expect(asset.balance).toBe(tokens(25).toString());
    const left = await prisma.user.findMany({ where: { isDemo: true } });
    expect(left.map((u) => u.id)).toEqual([newDemo.id]);
  });
});

describe("demo accounts", () => {
  it("fires the sample alert without touching the network", async () => {
    fake.state.rpcDown = true;
    fake.state.pricesDown = true;
    const { id } = await createDemoUser();

    const first = await checkAlerts(id);
    expect(first.triggered.map((t) => t.message)).toEqual([
      expect.stringMatching(/^Aave fell 12\.6% in 24 hours/),
    ]);
    expect((await checkAlerts(id)).triggered).toHaveLength(0);
  });
});
