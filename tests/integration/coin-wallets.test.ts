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
    hasHistory: true,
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
});

it("puts these wallets in a backup as they are written", async () => {
  await follow(BTC);
  await follow(SOL);
  const me = session.user as Parameters<typeof makeBackup>[0];
  const backup = readBackup(JSON.parse(JSON.stringify(await makeBackup(me))), me);
  expect(backup.wallets.map((w) => w.address)).toEqual(expect.arrayContaining([BTC, SOL]));
});

const past = (id: string, status = 200) =>
  answer(readHistory(request("/"), { params: Promise.resolve({ id }) }), status);
const NOON = Date.UTC(2025, 2, 14, 12) / 1000;
const OTHER_BTC = "1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2";

it("finds what came into a Bitcoin wallet, and moves to their own", async () => {
  const { data } = await follow(BTC);
  await follow(OTHER_BTC);
  const out = (address: string, value: number) => ({ scriptpubkey_address: address, value });
  const tx = (n: number, from: string, vout: ReturnType<typeof out>[], spent = 1e8) => ({
    txid: `t${n}`,
    vin: [{ prevout: out(from, spent) }],
    vout,
    status: { block_time: NOON - n * 86_400 },
  });
  fake.state.bitcoinPast[BTC] = [
    // The rest came back, and 1,000 went to the miners.
    tx(1, BTC, [out(OTHER_BTC, 4e7), out("bc1qshop", 1e7), out(BTC, 5e7 - 1000)]),
    tx(2, "bc1qexchange", [out(BTC, 1e8), out("bc1qchange", 5e8)]),
  ];
  const { data: found } = await past(data.id);
  expect(found.trades).toEqual([]);
  expect(found.received).toMatchObject([
    { kind: "BUY", symbol: "BTC", amount: 1, day: "2025-03-12", usd: null },
  ]);
  expect(found.moves).toMatchObject([{ symbol: "BTC", amount: 0.4, day: "2025-03-13" }]);
  expect(found.left).toMatchObject([{ count: 1 }]);
  expect(found.since).toBeNull();

  fake.state.bitcoinPast[BTC] = Array.from({ length: 600 }, (_, i) =>
    tx(i, "bc1qexchange", [out(BTC, 1000)])
  );
  const long = (await past(data.id)).data;
  expect(long.received).toHaveLength(500);
  expect(long.since).toBe(new Date((NOON - 499 * 86_400) * 1000).toISOString().slice(0, 10));
  fake.state.unreachable.add("bitcoin");
  expect((await past(data.id, 502)).error).toContain("can't be read just now");
});

it("finds swaps on Solana, and passes over staking, fees and dust", async () => {
  fake.state.solana[SOL] = { sol: 1e9, staked: [2e9], tokens: [[BONK, "20000000", 5]] };
  const { data } = await follow(SOL);
  const token = (
    accountIndex: number,
    mint: string,
    owner: string,
    amount: number,
    decimals: number
  ) => ({
    accountIndex,
    mint,
    owner,
    uiTokenAmount: { amount: String(amount), decimals },
  });
  const tx = (
    n: number,
    accounts: Array<[string, number, number]>,
    more: Record<string, unknown> = {},
    instructions: unknown[] = []
  ) => ({
    signature: `s${n}`,
    accounts: accounts.map(([a]) => a),
    blockTime: NOON - n * 86_400,
    meta: {
      err: null,
      fee: 5000,
      preBalances: accounts.map(([, before]) => before),
      postBalances: accounts.map(([, , after]) => after),
      ...more,
    },
    transaction: {
      message: { accountKeys: accounts.map(([pubkey]) => ({ pubkey })), instructions },
    },
  });
  const rent = 2_039_280;
  fake.state.solanaPast = [
    // Bonk for dollars, with a tip, and an account opened for it.
    tx(
      1,
      [
        [SOL, 5e9, 5e9 - 5000 - rent - 100_000],
        [`account-${BONK}`, 0, rent],
        ["mine", rent, rent],
        ["pool", 0, 0],
        ["pool2", 0, 0],
        ["tips", 1, 100_001],
      ],
      {
        preTokenBalances: [
          token(2, USDC_ON_SOLANA, SOL, 50e6, 6),
          token(3, BONK, "POOL", 9e9, 5),
          token(4, USDC_ON_SOLANA, "POOL", 0, 6),
        ],
        postTokenBalances: [
          token(1, BONK, SOL, 4e9, 5),
          token(2, USDC_ON_SOLANA, SOL, 10e6, 6),
          token(3, BONK, "POOL", 5e9, 5),
          token(4, USDC_ON_SOLANA, "POOL", 40e6, 6),
        ],
      }
    ),
    // One SOL for Bonk, which went through an account for wrapped SOL that is theirs.
    tx(
      2,
      [
        [SOL, 5e9, 4e9 - 5000],
        ["wrapped", 0, 0],
        [`account-${BONK}`, rent, rent],
        ["pool", 7e9, 8e9],
        ["pool2", rent, rent],
      ],
      {
        preTokenBalances: [
          token(2, BONK, SOL, 0, 5),
          token(3, WRAPPED, "POOL", 7e9, 9),
          token(4, BONK, "POOL", 9e9, 5),
        ],
        postTokenBalances: [
          token(2, BONK, SOL, 6e9, 5),
          token(3, WRAPPED, "POOL", 8e9, 9),
          token(4, BONK, "POOL", 3e9, 5),
        ],
      }
    ),
    // Staked, in an account that is gone by now, and taken out again.
    tx(
      3,
      [
        [SOL, 1e9, 4e9 - 5000],
        ["old-stake", 3e9, 0],
      ],
      {},
      [
        {
          program: "stake",
          parsed: { type: "withdraw", info: { stakeAccount: "old-stake", withdrawAuthority: SOL } },
        },
      ]
    ),
    tx(4, [
      [SOL, 4e9, 1e9 - 5000],
      ["old-stake", 0, 3e9],
    ]),
    tx(5, [
      ["spammer", 1e9, 1e9 - 5001],
      [SOL, 1e9, 1e9 + 1],
    ]),
    { ...tx(6, [[SOL, 5e9, 1e9]]), meta: { ...tx(6, [[SOL, 5e9, 1e9]]).meta, err: {} } },
    // Only the account for Bonk is named here, not the wallet.
    tx(
      7,
      [
        ["friend", 1e9, 1e9 - 5000],
        ["friends-account", rent, rent],
        [`account-${BONK}`, rent, rent],
      ],
      {
        preTokenBalances: [token(1, BONK, "friend", 5e5, 5), token(2, BONK, SOL, 0, 5)],
        postTokenBalances: [token(1, BONK, "friend", 0, 5), token(2, BONK, SOL, 5e5, 5)],
      }
    ),
    tx(8, [
      ["exchange", 9e12, 9e12 - 2e9 - 5000],
      [SOL, 0, 2e9],
    ]),
    tx(9, [
      [SOL, 5e9, 4e9 - 5000],
      ["shop", 0, 1e9],
    ]),
  ];
  const { data: found } = await past(data.id);
  expect(found.trades).toMatchObject([
    { kind: "BUY", symbol: "BONK", amount: 40_000, usd: 40, day: "2025-03-13" },
    { kind: "SELL", symbol: "SOL", amount: 1, usd: null, day: "2025-03-12" },
    { kind: "BUY", symbol: "BONK", amount: 60_000, usd: null },
  ]);
  expect(found.received).toMatchObject([
    { symbol: "BONK", amount: 5, day: "2025-03-07" },
    { symbol: "SOL", amount: 2, day: "2025-03-06" },
  ]);
  expect(found).toMatchObject({ moves: [], left: [{ count: 1 }], since: null });
  fake.state.unreachable.add("solana");
  await past(data.id, 502);
}, 30_000);
