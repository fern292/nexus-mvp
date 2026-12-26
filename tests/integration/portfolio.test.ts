import { describe, expect, it } from "vitest";
import { getSummary, refreshPrices, syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import {
  allowSync,
  createUser,
  fake,
  LINK,
  tokens,
  UNI,
  setUpTestWorld,
  WALLET,
} from "../support/setup";

setUpTestWorld();

const assets = (walletId: string) =>
  prisma.asset.findMany({ where: { walletId }, orderBy: { valueUsd: "desc" } });

function seedChain() {
  fake.state.wallets[WALLET] = { eth: tokens(2), tokens: { [LINK]: tokens(10.5) } };
  fake.state.prices = {
    native: { usd: 1600, change24h: 0 },
    [LINK]: { usd: 8, change24h: -20 },
  };
}

describe("syncWallet", () => {
  it("stores ETH and tokens with what they're worth", async () => {
    seedChain();
    const { id, walletId } = await createUser();
    expect(await syncWallet(walletId)).toMatchObject({ status: "success", added: 2 });

    const [eth, link] = await assets(walletId);
    expect(eth).toMatchObject({ symbol: "ETH", balance: "2000000000000000000", valueUsd: 3200 });
    expect(link).toMatchObject({ symbol: "LINK", priceUsd: 8, valueUsd: 84, change24h: -20 });

    const summary = await getSummary({ userId: id });
    expect(summary.totalUsd).toBe(3284);
    // LINK was worth 105 yesterday, so the portfolio is down 21.
    expect(summary.change24hUsd).toBeCloseTo(-21);
    // One point for everything, and one for the portfolio.
    expect(await prisma.portfolioSnapshot.count({ where: { userId: id } })).toBe(2);
  });

  it("keeps every balance when Ethereum can't be reached", async () => {
    seedChain();
    const { walletId } = await createUser();
    await syncWallet(walletId);
    await allowSync(walletId);
    fake.state.rpcDown = true;

    expect(await syncWallet(walletId)).toMatchObject({ status: "error", removed: 0 });
    expect(await assets(walletId)).toHaveLength(2);
    const wallet = await prisma.wallet.findUniqueOrThrow({ where: { id: walletId } });
    expect(wallet.syncError).toContain("last balances");
  });

  it("keeps a token whose contract didn't answer", async () => {
    seedChain();
    const { walletId } = await createUser();
    await syncWallet(walletId);
    await allowSync(walletId);
    fake.state.broken.add(LINK);

    expect(await syncWallet(walletId)).toMatchObject({ status: "success", removed: 0 });
    expect((await assets(walletId)).map((a) => a.symbol)).toContain("LINK");
  });

  it("updates balances and keeps old prices when the price service is down", async () => {
    seedChain();
    const { walletId } = await createUser();
    await syncWallet(walletId);
    await allowSync(walletId);
    fake.state.pricesDown = true;
    fake.state.wallets[WALLET].tokens[LINK] = tokens(20);

    const result = await syncWallet(walletId);
    expect(result).toMatchObject({ status: "success", updated: 1 });
    expect(result.message).toContain("prices");
    const link = (await assets(walletId)).find((a) => a.symbol === "LINK");
    expect(link).toMatchObject({ priceUsd: 8, valueUsd: 160 });
  });

  it("removes sold tokens, but not ones an alert still watches", async () => {
    seedChain();
    fake.state.wallets[WALLET].tokens[UNI] = tokens(3);
    const { id, walletId } = await createUser();
    await syncWallet(walletId);
    const link = (await assets(walletId)).find((a) => a.symbol === "LINK")!;
    await prisma.alert.create({
      data: { userId: id, type: "PRICE_BELOW", assetId: link.id, threshold: "5" },
    });

    fake.state.wallets[WALLET].tokens = {};
    await allowSync(walletId);
    expect(await syncWallet(walletId)).toMatchObject({ removed: 2 });

    const left = await assets(walletId);
    expect(left.map((a) => a.symbol).sort()).toEqual(["ETH", "LINK"]);
    expect(left.find((a) => a.symbol === "LINK")).toMatchObject({ balance: "0", valueUsd: 0 });
    expect((await getSummary({ userId: id })).tokenCount).toBe(1);
  });

  it("runs once when two requests arrive together", async () => {
    seedChain();
    const { walletId } = await createUser();
    const results = await Promise.all([syncWallet(walletId), syncWallet(walletId)]);
    expect(results.map((r) => r.status).sort()).toEqual(["skipped", "success"]);
    expect(await assets(walletId)).toHaveLength(2);
  });

  it("tells the user about a new token, but not about their first sync", async () => {
    seedChain();
    const { id, walletId } = await createUser();
    await prisma.alert.create({ data: { userId: id, type: "NEW_ASSET" } });
    await syncWallet(walletId);
    expect(await prisma.notification.count()).toBe(0);

    fake.state.wallets[WALLET].tokens[UNI] = tokens(3);
    await allowSync(walletId);
    await syncWallet(walletId);
    const [notification] = await prisma.notification.findMany();
    expect(notification.message).toBe("3 UNI arrived.");
  });
});

it("refreshes prices without reading the wallet again", async () => {
  seedChain();
  const { id, walletId } = await createUser();
  await syncWallet(walletId);
  await prisma.asset.updateMany({ data: { priceUpdatedAt: new Date(0) } });
  fake.state.prices.native = { usd: 2000, change24h: 25 };
  fake.state.rpcDown = true;

  await refreshPrices(id);
  expect((await getSummary({ userId: id })).totalUsd).toBe(4084);
});
