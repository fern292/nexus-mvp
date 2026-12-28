import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { checkForArrivals } from "@/lib/arrivals";
import { makeBackup, readBackup } from "@/lib/backup";
import { getSummary, syncWallet } from "@/lib/portfolio";
import { answer, request } from "../support/http";
import { allowSync, createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isDemo: boolean; address: string },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as listArrivals } from "@/app/api/arrivals/route";
import { GET as readHistory } from "@/app/api/wallets/[id]/history/route";
import { GET as listWallets, POST as addWallet } from "@/app/api/wallets/route";

setUpTestWorld();

const BTC = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4";
const SOL = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const USDC_ON_SOLANA = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const BONK = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";
const WRAPPED = "So11111111111111111111111111111111111111112";

let user: Awaited<ReturnType<typeof createUser>>;
let portfolioId: string;
beforeEach(async () => {
  fake.state.unreachable.clear();
  fake.state.prices = {
    "coingecko:bitcoin": { usd: 50_000, change24h: 0 },
    "coingecko:solana": { usd: 100, change24h: 0 },
    "coingecko:bonk": { usd: 0.01, change24h: 0, symbol: "BONK" },
    [USDC]: { usd: 1, change24h: 0 },
  };
  user = await createUser();
  portfolioId = user.portfolioId;
  session.user = { id: user.id, isDemo: false, address: WALLET };
});

const follow = (address: string, status = 201) =>
  answer(addWallet(request("/", { address, portfolioId })), status);
const held = async (address: string) =>
  (await prisma.asset.findMany({ where: { wallet: { address } }, orderBy: { symbol: "asc" } })).map(
    (a) => `${a.chainId} ${a.contract} ${a.symbol} ${a.balance} ${a.valueUsd}`
  );

it("reads a Bitcoin wallet, and notices when more comes in", async () => {
  fake.state.bitcoin[BTC] = 1e8;
  const { data, sync } = await follow(BTC.toUpperCase());
  expect(sync).toMatchObject({ status: "success", added: 1 });
  expect(await held(BTC)).toEqual(["-1 coingecko:bitcoin BTC 100000000 50000"]);
  expect((await getSummary({ userId: user.id })).totalUsd).toBeGreaterThanOrEqual(50_000);
  const { data: wallets } = await answer(listWallets());
  expect(wallets.find((w: { id: string }) => w.id === data.id)).toMatchObject({
    network: "Bitcoin",
    hasHistory: false,
    isPrimary: false,
  });

  fake.state.bitcoin[BTC] = 1.5e8;
  const look = async (minutesAgo: number) => {
    await prisma.user.updateMany({ data: { arrivalsCheckedAt: null } });
    await allowSync(data.id);
    const lastSyncedAt = new Date(Date.now() - minutesAgo * 60_000);
    await prisma.wallet.update({ where: { id: data.id }, data: { lastSyncedAt } });
    await checkForArrivals(user.id);
  };
  await look(1);
  expect(await prisma.arrival.count()).toBe(0);
  await look(3);
  expect(await prisma.arrival.findMany()).toMatchObject([
    { contract: "coingecko:bitcoin", amount: "50000000", valueUsd: 25_000 },
  ]);
  expect((await answer(listArrivals(request("/")))).mustLook).toBe(true);
});

it("reads SOL with what is staked, and only tokens that are known", async () => {
  fake.state.solana[SOL] = {
    sol: 1e9,
    staked: [2e9, 3e9],
    tokens: [
      [USDC_ON_SOLANA, "5000000", 6],
      [USDC_ON_SOLANA, "1000000", 6],
      [BONK, "20000000", 5],
      [WRAPPED, "500000000", 9],
      ["CHWqgrCM9BsRM6Mhd75sHbUsSNFNW8azTyjjqNLfK3Ue", "999999999", 4],
    ],
  };
  await follow(SOL);
  expect(await held(SOL)).toEqual([
    "-2 coingecko:bonk BONK 20000000 2",
    "-2 coingecko:solana SOL 6500000000 650",
    `-2 ${USDC} USDC 6000000 6`,
  ]);
});

it("keeps the last balances when the network doesn't answer", async () => {
  fake.state.solana[SOL] = { sol: 1e9 };
  const { data } = await follow(SOL);
  fake.state.unreachable.add("solana");
  await allowSync(data.id);
  expect(await syncWallet(data.id)).toMatchObject({
    status: "error",
    message: "Couldn't reach Solana. Your last balances are still shown.",
  });
  expect(await held(SOL)).toHaveLength(1);
});

it("doesn't take a wrong address, or the key to all of them", async () => {
  expect((await follow(`${BTC.slice(0, -1)}5`, 400)).error).toContain("Bitcoin or Solana address");
  const xpub = `xpub${"6CUGRUonZSQ4TWtTMmzXdrXDtypWKiKrhko4egpiMZbpiaQL2jkwSB1icqYh2cfDfVxdx4df189oLKnC5fSwqPfgyP3hooxujYzAu3fDVmz"}`;
  expect((await follow(xpub, 400)).error).toContain("Enter one Bitcoin address");
  const { data } = await follow(BTC);
  const params = Promise.resolve({ id: data.id as string });
  expect((await answer(readHistory(request("/"), { params }), 400)).error).toContain("Ethereum");
});

it("puts these wallets in a backup as they are written", async () => {
  await follow(BTC);
  await follow(SOL);
  const me = session.user as Parameters<typeof makeBackup>[0];
  const backup = readBackup(JSON.parse(JSON.stringify(await makeBackup(me))), me);
  expect(backup.wallets.map((w) => w.address)).toEqual(expect.arrayContaining([BTC, SOL]));
});
