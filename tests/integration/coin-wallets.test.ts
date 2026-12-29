import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { checkForArrivals } from "@/lib/arrivals";
import { makeBackup, readBackup } from "@/lib/backup";
import { deriveAddresses, readWalletKey, writeWalletKey } from "@/lib/bitcoin-keys";
import { runScheduledCheck } from "@/lib/cron";
import { getSummary, syncWallet } from "@/lib/portfolio";
import { answer, request } from "../support/http";
import { allowSync, createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isDemo: boolean; address: string },
}));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as listArrivals } from "@/app/api/arrivals/route";
import { GET as readHistory } from "@/app/api/wallets/[id]/history/route";
import { PATCH as changeWallet } from "@/app/api/wallets/[id]/route";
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

it("doesn't take a wrong address, or a secret", async () => {
  expect((await follow(`${BTC.slice(0, -1)}5`, 400)).error).toContain("Bitcoin or Solana address");
  expect((await follow(`${"abandon ".repeat(11)}about`, 400)).error).toContain("Never paste it");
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

  // Alchemy tells about the past a page at a time, though it won't say where SOL is staked.
  expect(fake.state.solanaAsked).toContain("/solana-strict getTransactionsForAddress");
  expect(fake.state.solanaAsked.filter((a) => a.endsWith("getTransaction"))).toEqual([]);

  // Another service, which only has the older way of asking, says the same.
  fake.state.solanaPages = false;
  expect((await past(data.id)).data).toEqual(found);
  fake.state.solanaPages = true;
  fake.state.solanaPast = Array.from({ length: 700 }, (_, i) =>
    tx(i, [
      ["exchange", 9e12, 7e12 - 5000],
      [SOL, 0, 2e12],
    ])
  );
  const long = (await past(data.id)).data;
  expect(long.received).toHaveLength(500);
  expect(long.since).toBe(new Date((NOON - 499 * 86_400) * 1000).toISOString().slice(0, 10));
  fake.state.unreachable.add("solana");
  await past(data.id, 502);
}, 30_000);

it("finds what staked SOL earned, about once a month", async () => {
  fake.state.solana[SOL] = { sol: 1e9, staked: [2e9, 3e9] };
  fake.state.prices["coingecko:solana"] = { usd: 50, change24h: 0, days: 900 };
  fake.state.solanaStakes = {
    "stake-0": { from: 960, start: 2e9, each: 1e6 },
    // SOL was put in along the way, which is no reward.
    "stake-1": { from: 940, until: 990, start: 3e9, each: 2e6, added: [[970, 1e9]] },
  };
  fake.state.solanaEpoch = 1050;
  const { data } = await follow(SOL);
  const { data: found } = await past(data.id);
  // The whole steps of 28 end at 1036, 1008, 980 and 952.
  const day = (epoch: number) =>
    new Date(Date.now() - (1050 - epoch) * 2 * 86_400_000).toISOString().slice(0, 10);
  expect(found.staking).toEqual({ isUnread: false, since: null });
  expect(found.trades).toEqual(
    [
      [1036, 0.028],
      [1008, 0.028 + 0.02],
      [980, 0.02 + 0.056],
      [952, 0.024],
    ].map(([epoch, amount]) => ({
      kind: "BUY",
      isReward: true,
      symbol: "SOL",
      contract: "coingecko:solana",
      day: day(epoch),
      amount: expect.closeTo(amount, 9),
      // In the tests, everything cost half as much before today.
      usd: expect.closeTo(amount * 25, 6),
    }))
  );
  // Later on the same ones have the same day, so that they aren't added twice.
  fake.state.solanaEpoch = 1060;
  expect((await past(data.id)).data.trades).toHaveLength(4);

  fake.state.solanaRewardsDown = true;
  expect((await past(data.id)).data).toMatchObject({ trades: [], staking: { isUnread: true } });
});

it("writes down staking rewards by itself, once it is switched on", async () => {
  fake.state.solana[SOL] = { sol: 1e9, staked: [2e9] };
  fake.state.prices["coingecko:solana"] = { usd: 50, change24h: 0, days: 900 };
  fake.state.solanaStakes = { "stake-0": { from: 900, start: 2e9, each: 1e6 } };
  fake.state.solanaEpoch = 1040;
  const { data } = await follow(SOL);
  const { data: other } = await follow(BTC);
  const set = (id: string, addsRewards: boolean, status = 200) =>
    answer(
      changeWallet(request("/", { addsRewards }), { params: Promise.resolve({ id }) }),
      status
    );
  const written = () => prisma.purchase.findMany({ orderBy: { boughtOn: "asc" } });
  const check = async () => {
    await prisma.wallet.updateMany({ data: { rewardsCheckedAt: null } });
    return (await runScheduledCheck()).rewardsAdded;
  };
  await set(other.id, true, 400);
  expect(await check()).toBe(0);
  await set(data.id, true);
  const { data: wallets } = await answer(listWallets());
  const isOn = (id: string) => wallets.find((w: { id: string }) => w.id === id).addsRewards;
  expect([isOn(data.id), isOn(other.id)]).toEqual([true, null]);
  // What ended before that day is for whoever imports it.
  expect(await check()).toBe(0);

  // As if it was switched on 60 days ago. In the tests, an epoch takes two days.
  const longAgo = new Date(Date.now() - 60 * 86_400_000);
  await prisma.wallet.update({ where: { id: data.id }, data: { rewardsUntil: longAgo } });
  fake.state.solanaRewardsDown = true;
  expect(await check()).toBe(0);
  fake.state.solanaRewardsDown = false;
  expect(await check()).toBe(1);
  const [reward] = await written();
  expect(reward).toMatchObject({ contract: "coingecko:solana", isReward: true, kind: "BUY" });
  expect(reward.amount).toBeCloseTo(0.028, 9);
  expect(reward.paidUsd).toBeCloseTo(0.7, 6);
  const [told] = await prisma.notification.findMany();
  expect(told.message).toMatch(/^0\.028 SOL, worth \$0\.70 when they came in\./);
  // Neither the next look nor importing its past counts it again.
  expect(await check()).toBe(0);
  await prisma.purchase.updateMany({ data: { amount: 0.03 } });
  const { data: found } = await past(data.id);
  expect(found.trades[0]).toMatchObject({ isReward: true, amount: 0.03 });

  const backup = readBackup(
    JSON.parse(JSON.stringify(await makeBackup(session.user!))),
    session.user!
  );
  expect(backup.wallets.find((w) => w.address === SOL)!.addsRewards).toBe(true);
  await set(data.id, false);
  expect((await prisma.wallet.findUniqueOrThrow({ where: { id: data.id } })).rewardsUntil).toBe(
    null
  );
});

const ZPUB =
  "zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs";

it("follows a whole Bitcoin wallet by its key, also where it goes next", async () => {
  const key = readWalletKey(ZPUB)!;
  const at = (chain: 0 | 1, i: number) => deriveAddresses(key, chain, i, 1)[0];
  const add = (address: string, more: object, status = 201) =>
    answer(addWallet(request("/", { address, portfolioId, ...more })), status);
  expect((await add(ZPUB, {}, 400)).error).toContain("whole Bitcoin wallet");
  const asXpub = writeWalletKey(key.key, "xpub");
  // Nothing says which kind of address it uses before one was.
  expect((await add(asXpub, { isWholeWallet: true }, 400)).error).toContain("Nothing was ever");
  const followed = await prisma.wallet.findMany({ select: { address: true } });
  expect(followed.filter((w) => w.address.includes("pub"))).toEqual([]);

  Object.assign(fake.state.bitcoin, { [at(0, 0)]: 0, [at(0, 19)]: 1e8, [at(1, 3)]: 5e7 });
  // Too far after the last one that was used, where no wallet looks.
  fake.state.bitcoin[at(0, 45)] = 9e8;
  const { data } = await add(asXpub, { isWholeWallet: true });
  expect(data.address).toBe(ZPUB);
  expect(await held(ZPUB)).toEqual(["-1 coingecko:bitcoin BTC 150000000 75000"]);
  expect(JSON.stringify(fake.state.bitcoinAsked)).not.toContain("pub");

  fake.state.bitcoin[at(0, 38)] = 1e8;
  await allowSync(data.id);
  await syncWallet(data.id);
  expect(await held(ZPUB)).toEqual(["-1 coingecko:bitcoin BTC 1150000000 575000"]);

  // The change goes back to the wallet, and the rest to another one that is theirs.
  await follow(BTC);
  const out = (address: string, value: number) => ({ scriptpubkey_address: address, value });
  const tx = {
    txid: "t1",
    vin: [{ prevout: out(at(0, 0), 6e7) }, { prevout: out(at(0, 19), 4e7) }],
    vout: [out(BTC, 3e7), out(at(1, 3), 7e7 - 500)],
    status: { block_time: NOON },
  };
  for (const address of [at(0, 0), at(0, 19), at(1, 3), BTC]) {
    fake.state.bitcoinPast[address] = [tx];
  }
  const move = { symbol: "BTC", amount: 0.3, to: "bc1qw5...f3t4", from: "zpub6r...tZYs" };
  expect((await past(data.id)).data).toMatchObject({ received: [], left: [], moves: [move] });
  const other = (await answer(listWallets())).data.find(
    (w: { address: string }) => w.address === BTC
  );
  expect((await past(other.id)).data).toMatchObject({ received: [], left: [], moves: [move] });

  const me = session.user as Parameters<typeof makeBackup>[0];
  const backup = readBackup(JSON.parse(JSON.stringify(await makeBackup(me))), me);
  expect(backup.wallets.map((w) => w.address)).toContain(ZPUB);
}, 30_000);
