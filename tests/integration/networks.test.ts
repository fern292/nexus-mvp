import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { checkForArrivals } from "@/lib/arrivals";
import { getSummary, syncWallet } from "@/lib/portfolio";
import { readMovements } from "@/lib/wallet-history";
import { answer, request } from "../support/http";
import { allowSync, createUser, fake, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as listArrivals } from "@/app/api/arrivals/route";
import { GET as readHistory } from "@/app/api/wallets/[id]/history/route";

setUpTestWorld();

const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const USDC_ON_BASE = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";
const WETH_ON_BASE = "0x4200000000000000000000000000000000000006";
const DOLLARS = (n: number) => BigInt(n * 1e6);

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  fake.state.wallets[WALLET] = { eth: tokens(1), tokens: { [USDC]: DOLLARS(100) } };
  fake.state.elsewhere = {
    base: { [WALLET]: { eth: tokens(2), tokens: { [USDC_ON_BASE]: DOLLARS(50) } } },
    arbitrum: { [WALLET]: { eth: tokens(4), tokens: {} } },
  };
  fake.state.prices = {
    native: { usd: 1000, change24h: 0 },
    [USDC]: { usd: 1, change24h: 0 },
  };
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
});
afterEach(() => {
  fake.state.listsTokens = false;
  delete process.env.ALCHEMY_API_KEY;
});

const balances = async () =>
  (await prisma.asset.findMany({ orderBy: [{ chainId: "asc" }, { symbol: "asc" }] })).map(
    (a) => `${a.chainId} ${a.contract} ${a.valueUsd}`
  );
const sync = async () => {
  await allowSync(user.walletId);
  return syncWallet(user.walletId);
};
const look = async () => {
  await prisma.user.updateMany({ data: { arrivalsCheckedAt: null } });
  await allowSync(user.walletId);
  await checkForArrivals(user.id);
};

it("reads a wallet on every network, with the same coin under one key", async () => {
  await sync();
  expect(await balances()).toEqual([
    "1 native 1000",
    `1 ${USDC} 100`,
    "8453 native 2000",
    `8453 ${USDC} 50`,
    "42161 native 4000",
  ]);
  const summary = await getSummary({ userId: user.id });
  expect(summary.totalUsd).toBe(7150);
  // Read again, nothing is added twice.
  expect(await sync()).toMatchObject({ added: 0, updated: 0, removed: 0 });
});

it("doesn't announce what was already there when it first reads a network", async () => {
  await prisma.alert.create({ data: { userId: user.id, type: "NEW_ASSET" } });
  const { base, arbitrum } = fake.state.elsewhere;
  // The way every wallet was before Folioheron read more than Ethereum.
  fake.state.elsewhere = {};
  await sync();
  await prisma.wallet.updateMany({ data: { networks: [] } });
  fake.state.elsewhere = { base, arbitrum };

  await look();
  expect(await prisma.asset.count()).toBe(5);
  expect(await prisma.arrival.count()).toBe(0);
  expect(await prisma.notification.count()).toBe(0);

  base[WALLET].eth = tokens(3);
  await look();
  expect(await prisma.arrival.findMany()).toMatchObject([{ contract: "native", valueUsd: 1000 }]);
});

it("keeps what it knew of a network that doesn't answer, and says so", async () => {
  await sync();
  fake.state.unreachable.add("base");
  fake.state.wallets[WALLET].eth = tokens(5);
  fake.state.elsewhere.arbitrum[WALLET].eth = BigInt(0);
  expect(await sync()).toMatchObject({ status: "success", updated: 1, removed: 1 });
  expect(await balances()).toEqual([
    "1 native 5000",
    `1 ${USDC} 100`,
    "8453 native 2000",
    `8453 ${USDC} 50`,
  ]);
  const wallet = () => prisma.wallet.findUniqueOrThrow({ where: { id: user.walletId } });
  expect((await wallet()).syncError).toContain("Couldn't reach Base");

  // Back again, it is the same coins and not new ones.
  fake.state.unreachable.clear();
  await sync();
  expect(await prisma.arrival.count()).toBe(1);
  expect((await wallet()).syncError).toBeNull();
});

it("finds purchases made on another network", async () => {
  process.env.ALCHEMY_API_KEY = "secret-key";
  const about = {
    blockNum: "0x5",
    hash: "0x5",
    category: "erc20",
    metadata: { blockTimestamp: "2025-03-14T10:00:00.000Z" },
  };
  const POOL = "0x00000000000000000000000000000000000000cc";
  const hex = (value: bigint) => `0x${value.toString(16)}`;
  fake.state.transfersElsewhere.base = [
    {
      ...about,
      from: WALLET,
      to: POOL,
      rawContract: { value: hex(DOLLARS(1500)), address: USDC_ON_BASE, decimal: "0x6" },
    },
    {
      ...about,
      from: POOL,
      to: WALLET,
      rawContract: { value: hex(tokens(1)), address: WETH_ON_BASE, decimal: "0x12" },
    },
  ];
  const read = () =>
    answer(readHistory(request("/"), { params: Promise.resolve({ id: user.walletId }) }), 200);
  const { data } = await read();
  expect(data.trades).toMatchObject([{ kind: "BUY", contract: "native", amount: 1, usd: 1500 }]);
  expect(data.unread).toEqual([]);

  fake.state.unreachable.add("base");
  expect((await readMovements(WALLET)).unread).toEqual(["Base"]);
});

const POL = "0x455e53cbb86018ac2b8092fdcd39d8444affc3f6";
const POL_AS_TOKEN = "0x0000000000000000000000000000000000001010";
const WPOL = "0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270";
const USDC_ON_POLYGON = "0x3c499c542cef5e3811e1192ce70d8cc03d5c3359";

it("reads Polygon's own coin as POL, once, and notices when more comes in", async () => {
  process.env.ALCHEMY_API_KEY = "secret-key";
  fake.state.listsTokens = true;
  fake.state.prices[POL] = { usd: 0.5, change24h: 0 };
  // Polygon shows the same balance as a token too.
  const onPolygon = (n: number) => ({ eth: tokens(n), tokens: { [POL_AS_TOKEN]: tokens(n) } });
  fake.state.elsewhere = {
    optimism: { [WALLET]: { eth: tokens(1), tokens: {} } },
    polygon: { [WALLET]: onPolygon(10) },
  };
  await sync();
  expect(await balances()).toEqual([
    "1 native 1000",
    `1 ${USDC} 100`,
    "10 native 1000",
    `137 ${POL} 5`,
  ]);

  const lastSync = async () =>
    (await prisma.wallet.findUniqueOrThrow({ where: { id: user.walletId } })).lastSyncedAt;
  const before = await lastSync();
  await look();
  expect(await lastSync()).toEqual(before);

  fake.state.elsewhere.polygon[WALLET] = onPolygon(14);
  await look();
  expect(await prisma.arrival.findMany()).toMatchObject([
    { contract: POL, symbol: "POL", valueUsd: 2 },
  ]);
});

it("tells POL from ETH in what happened on Polygon", async () => {
  process.env.ALCHEMY_API_KEY = "secret-key";
  const POOL = "0x00000000000000000000000000000000000000cc";
  const hex = (value: bigint) => `0x${value.toString(16)}`;
  const move = (
    hash: string,
    isIn: boolean,
    value: bigint,
    address: string | null,
    other = POOL
  ) => ({
    blockNum: hash,
    hash,
    category: address ? "erc20" : "external",
    metadata: { blockTimestamp: "2025-03-14T10:00:00.000Z" },
    from: isIn ? other : WALLET,
    to: isIn ? WALLET : other,
    rawContract: {
      value: hex(value),
      address,
      decimal: address === USDC_ON_POLYGON ? "0x6" : "0x12",
    },
  });
  fake.state.transfersElsewhere.polygon = [
    move("0x5", false, DOLLARS(50), USDC_ON_POLYGON),
    move("0x5", true, tokens(100), null),
    move("0x5", true, tokens(100), POL_AS_TOKEN),
    // Wrapping it changes nothing, and wrapped it is the same coin.
    move("0x6", false, tokens(40), null, WPOL),
    move("0x7", false, tokens(40), WPOL),
    move("0x7", true, DOLLARS(30), USDC_ON_POLYGON),
  ];
  const { data } = await answer(
    readHistory(request("/"), { params: Promise.resolve({ id: user.walletId }) }),
    200
  );
  expect(data.trades).toMatchObject([
    { kind: "BUY", contract: POL, symbol: "POL", amount: 100, usd: 50 },
    { kind: "SELL", contract: POL, symbol: "POL", amount: 40, usd: 30 },
  ]);
  expect([...data.trades, ...data.received]).toHaveLength(2);
  expect(data.left).toEqual([]);
});

const BNB = "coingecko:binancecoin";
const AVAX = "coingecko:avalanche-2";
const USDT = "0xdac17f958d2ee523a2206206994597c13d831ec7";
const USDT_ON_BNB = "0x55d398326f99059ff775485246999027b3197955";
const ETH_ON_BNB = "0x2170ed0880ac9a755fd29b2688956bd959f933f8";
const BNB_USDT_AT_AAVE = "0xa9251ca9de909cb71783723713b21e4233fbf1b1";

it("reads BNB Chain and Avalanche, where the same coin can have other decimals", async () => {
  Object.assign(fake.state.prices, {
    [BNB]: { usd: 500, change24h: 0 },
    [AVAX]: { usd: 5, change24h: 0 },
    [USDT]: { usd: 1, change24h: 0 },
  });
  fake.state.wallets[WALLET] = { eth: tokens(1), tokens: { [USDT]: DOLLARS(100) } };
  fake.state.elsewhere = {};
  await sync();
  const mustLook = async () => (await answer(listArrivals(request("/")), 200)).mustLook;
  // Alchemy tells about everything this wallet has.
  expect(await mustLook()).toBe(false);

  await prisma.wallet.updateMany({ data: { networks: [] } });
  fake.state.elsewhere = {
    bsc: {
      [WALLET]: {
        eth: tokens(2),
        tokens: {
          [USDT_ON_BNB]: tokens(40),
          [ETH_ON_BNB]: tokens(3),
          [BNB_USDT_AT_AAVE]: tokens(10),
        },
      },
    },
    avax: { [WALLET]: { eth: tokens(20), tokens: {} } },
  };
  await look();
  expect((await balances()).sort()).toEqual(
    [
      "1 native 1000",
      `1 ${USDT} 100`,
      `56 ${BNB} 1000`,
      "56 native 3000",
      `56 ${USDT} 40`,
      `56 ${USDT} 10`,
      `43114 ${AVAX} 100`,
    ].sort()
  );
  expect((await getSummary({ userId: user.id })).totalUsd).toBe(5250);
  expect(await prisma.arrival.count()).toBe(0);
  expect(await mustLook()).toBe(true);

  fake.state.elsewhere.avax[WALLET].eth = tokens(22);
  await look();
  expect(await prisma.arrival.findMany()).toMatchObject([
    { contract: AVAX, symbol: "AVAX", valueUsd: 10 },
  ]);
});

it("knows what BNB cost when it was bought with dollars on BNB Chain", async () => {
  process.env.ALCHEMY_API_KEY = "secret-key";
  const POOL = "0x00000000000000000000000000000000000000cc";
  const about = {
    blockNum: "0x5",
    hash: "0x5",
    metadata: { blockTimestamp: "2025-03-14T10:00:00.000Z" },
  };
  const hex = (value: bigint) => `0x${value.toString(16)}`;
  fake.state.transfersElsewhere.bsc = [
    {
      ...about,
      category: "erc20",
      from: WALLET,
      to: POOL,
      rawContract: { value: hex(tokens(1200)), address: USDT_ON_BNB, decimal: "0x12" },
    },
    {
      ...about,
      category: "external",
      from: POOL,
      to: WALLET,
      rawContract: { value: hex(tokens(2)), address: null, decimal: "0x12" },
    },
  ];
  const { data } = await answer(
    readHistory(request("/"), { params: Promise.resolve({ id: user.walletId }) }),
    200
  );
  expect(data.trades).toMatchObject([
    { kind: "BUY", contract: BNB, symbol: "BNB", amount: 2, usd: 1200 },
  ]);
});
