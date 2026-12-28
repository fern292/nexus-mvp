import { beforeEach, expect, it, vi } from "vitest";
import { checkForArrivals } from "@/lib/arrivals";
import { addressOn, keyOf, NETWORKS } from "@/lib/networks";
import { getSummary, syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { readMix } from "@/lib/targets";
import { answer, request } from "../support/http";
import { allowSync, createUser, fake, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as alertTokens } from "@/app/api/alerts/tokens/route";
import { GET as listAssets } from "@/app/api/assets/route";

setUpTestWorld();

const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const LENT_USDC = "0x98c23e9d8f34fefb1b7bd6a91b7ff122f4e16f5c";
const LENT_ON_BASE = "0x4e65fe4dba92790696d040ac24aa414708f5c0ab";
const OWED_ETH = "0xea51d7853eefb32b6ee06b1c12e6dcca88be0ffe";
const WETH = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
const OWED_USDC_ON_OPTIMISM = "0x5d557b07776d12967914379c71a1310e917c7555";
const STETH = "0xae7ab96520de3a18e5e111b5eaab095312d7fe84";
const dollars = (n: number) => BigInt(Math.round(n * 1e6));

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  fake.state.wallets[WALLET] = {
    eth: tokens(1),
    tokens: { [USDC]: dollars(500), [LENT_USDC]: dollars(1000), [STETH]: tokens(2) },
  };
  fake.state.elsewhere = {
    base: { [WALLET]: { eth: BigInt(0), tokens: { [LENT_ON_BASE]: dollars(250) } } },
  };
  fake.state.prices = {
    native: { usd: 1000, change24h: 0 },
    [USDC]: { usd: 1, change24h: 0 },
    [STETH]: { usd: 1000, change24h: 0 },
    [WETH]: { usd: 1000, change24h: 0 },
  };
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  await syncWallet(user.walletId);
});

const sync = async () => {
  await allowSync(user.walletId);
  return syncWallet(user.walletId);
};

it("counts coins that are lent out as the same coin in another place", async () => {
  const { data } = await answer(listAssets(request("/")));
  const usdc = data.find((a: { contract: string }) => a.contract === USDC);
  expect(usdc).toMatchObject({ symbol: "USDC", balance: "1750000000", valueUsd: 1750 });
  const places = usdc.places.map((p: { chainId: number; lentOn: string | null }) => [
    p.chainId,
    p.lentOn,
  ]);
  expect(places).toEqual([
    [1, "Aave"],
    [1, null],
    [8453, "Aave"],
  ]);
  expect(await getSummary({ userId: user.id })).toMatchObject({
    totalUsd: 4750,
    stakedUsd: 2000,
    lentUsd: 1250,
    owedUsd: 0,
    tokenCount: 3,
  });
});

it("doesn't take interest, lending or getting coins back for news", async () => {
  const wallet = () => fake.state.wallets[WALLET].tokens;
  // Interest is stored, but is nothing to sync again or tell about.
  wallet()[LENT_USDC] += dollars(0.05);
  await prisma.user.updateMany({ data: { arrivalsCheckedAt: null } });
  await allowSync(user.walletId);
  await checkForArrivals(user.id);
  const stored = () => prisma.asset.findFirst({ where: { chainId: 1, lentOn: "Aave" } });
  expect((await stored())!.balance).toBe("1000000000");
  expect(await sync()).toMatchObject({ added: 0, updated: 0, removed: 0 });
  expect((await stored())!.balance).toBe("1000050000");

  // Lend out more, and take everything back with what it earned.
  wallet()[USDC] = dollars(100);
  wallet()[LENT_USDC] = dollars(1400.05);
  expect(await sync()).toMatchObject({ added: 0, updated: 2, removed: 0 });
  wallet()[USDC] = dollars(1500.05);
  delete wallet()[LENT_USDC];
  expect(await sync()).toMatchObject({ added: 0, updated: 1, removed: 1 });
  expect(await prisma.arrival.count()).toBe(0);

  // Coins that really are new still are.
  wallet()[USDC] = dollars(1600.05);
  await sync();
  expect(await prisma.arrival.findFirst()).toMatchObject({ contract: USDC, valueUsd: 100 });
});

it("takes what is borrowed off the total", async () => {
  await prisma.alert.create({ data: { userId: user.id, type: "NEW_ASSET" } });
  fake.state.wallets[WALLET].tokens[OWED_ETH] = tokens(0.5);
  await sync();
  expect(await prisma.notification.count()).toBe(0);
  expect(await prisma.arrival.count()).toBe(0);
  expect(await getSummary({ userId: user.id })).toMatchObject({
    totalUsd: 4250,
    owedUsd: 500,
    tokenCount: 3,
  });
  const { data } = await answer(listAssets(request("/")));
  expect(data.at(-1)).toMatchObject({ contract: OWED_ETH, symbol: "WETH", valueUsd: -500 });

  // A debt is nothing to be told the price of, or to have a share of.
  const contracts = (list: Array<{ contract: string }>) => list.map((t) => t.contract);
  expect(contracts((await answer(alertTokens())).data)).not.toContain(OWED_ETH);
  const mix = await readMix(user.id);
  expect(contracts(mix.coins.map((c) => c.coin))).not.toContain(OWED_ETH);

  // Paying back is no arrival either, though the value goes up.
  fake.state.wallets[WALLET].tokens[OWED_ETH] = tokens(0.1);
  await sync();
  expect(await prisma.arrival.count()).toBe(0);
  expect((await getSummary({ userId: user.id })).totalUsd).toBe(4650);
});

it("keeps what is lent out when its contract doesn't answer", async () => {
  fake.state.broken.add(LENT_USDC);
  await sync();
  expect((await getSummary({ userId: user.id })).totalUsd).toBe(4750);
});

it("knows each token once, and finds the coin itself and not what stands for it", () => {
  for (const network of NETWORKS) {
    const addresses = network.tokens.map((t) => t.address);
    expect(new Set(addresses).size).toBe(addresses.length);
    expect(addresses.every((a) => /^0x[\da-f]{40}$/.test(a))).toBe(true);
  }
  const [ethereum, base] = NETWORKS;
  expect(keyOf(base, LENT_ON_BASE)).toBe(USDC);
  expect(addressOn(ethereum, USDC)).toBe(USDC);
  const weeth = "0xcd5fe23c85820f7b72d0926fc9b05b43e359b7ee";
  expect(addressOn(ethereum, weeth)).toBe(weeth);
});

it("takes a loan off the total where the price service knows nothing of loans", async () => {
  const before = (await getSummary({ userId: user.id })).totalUsd;
  const owed = { [OWED_USDC_ON_OPTIMISM]: dollars(200) };
  fake.state.elsewhere.optimism = { [WALLET]: { eth: BigInt(0), tokens: owed } };
  await sync();
  expect(await getSummary({ userId: user.id })).toMatchObject({
    totalUsd: before - 200,
    owedUsd: 200,
  });
});
