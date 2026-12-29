import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { addUpFees } from "@/lib/fee-totals";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readFees } from "@/app/api/wallets/[id]/fees/route";

setUpTestWorld();

const read = (id: string, status = 200) =>
  answer(readFees(request("/"), { params: Promise.resolve({ id }) }), status);

let sent = 0;
/** A transaction of the wallet that cost so many billionths of a coin. */
const pay = (day: string, billionths: number, more: object = {}, network?: string) => {
  const hash = `0x${(++sent).toString(16).padStart(64, "0")}`;
  const list = network ? (fake.state.transfersElsewhere[network] ??= []) : fake.state.transfers;
  list.unshift({
    hash,
    from: WALLET,
    to: "0x5555555555555555555555555555555555555555",
    category: "external",
    rawContract: { value: "0x0", address: null, decimal: "0x12" },
    metadata: { blockTimestamp: `${day}T10:00:00.000Z` },
  });
  const effectiveGasPrice = `0x${(billionths * 1e4).toString(16)}`;
  fake.state.receipts[hash] = { from: WALLET, gasUsed: "0x186a0", effectiveGasPrice, ...more };
};

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  process.env.ALCHEMY_API_KEY = "secret-key";
  fake.state.prices = { native: { usd: 2000, change24h: 0, days: 400 } };
});
afterEach(() => {
  delete process.env.ALCHEMY_API_KEY;
});

it("adds up what a wallet paid, by month and network", async () => {
  pay(daysAgo(0), 1_000_000); // 0.001 ETH
  pay(daysAgo(0), 500_000, {}, "base");
  // What Base passes on to Ethereum counts as well.
  pay(daysAgo(0), 0, { l1Fee: `0x${(5e14).toString(16)}` }, "base");
  // Somebody else paid for this one.
  pay(daysAgo(0), 9_000_000, { from: "0x4444444444444444444444444444444444444444" });
  const { data } = await read(user.walletId);
  expect(data).toMatchObject({ since: null, unread: [], isExample: false });
  const month = daysAgo(0).slice(0, 7);
  const byNetwork = addUpFees(data.fees, "network");
  expect(byNetwork.map((f) => [f.name, f.count])).toEqual([
    ["Ethereum", 1],
    ["Base", 2],
  ]);
  for (const { usd } of byNetwork) expect(usd).toBeCloseTo(2, 6);
  expect(addUpFees(data.fees, "month")).toEqual([
    { name: month, count: 3, usd: expect.closeTo(4) },
  ]);
});

it("says which network is missing, and fails when all are", async () => {
  pay(daysAgo(1), 1_000_000);
  fake.state.unreachable.add("base");
  expect((await read(user.walletId)).data).toMatchObject({ unread: ["Base"] });
  fake.state.rpcDown = true;
  await read(user.walletId, 502);
});

it("only looks at someone's own wallets, and finds nothing in an unused one", async () => {
  expect((await read(user.walletId)).data.fees).toEqual([]);
  const other = await createUser("0x4444444444444444444444444444444444444444");
  session.user = { id: other.id, isDemo: false };
  await read(user.walletId, 404);
});

it("adds up fees on Bitcoin and Solana", async () => {
  const [btc, sol] = [
    "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa",
    "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
  ];
  const add = (address: string) =>
    prisma.wallet.create({ data: { userId: user.id, address, chainId: 1 } });
  fake.state.prices["coingecko:bitcoin"] = { usd: 50_000, change24h: 0, days: 400 };
  fake.state.prices["coingecko:solana"] = { usd: 50, change24h: 0, days: 400 };
  const time = Date.now() / 1000 - 3600;
  const out = (address: string, value: number) => ({
    prevout: { scriptpubkey_address: address, value },
  });
  const tx = (txid: string, vin: object[]) => ({
    txid,
    vin,
    vout: [],
    fee: 10_000,
    status: { block_time: time },
  });
  fake.state.bitcoinPast[btc] = [
    tx("a", [out(btc, 1e8)]),
    // Somebody else paid three quarters of this one, and all of the next.
    tx("b", [out(btc, 1e8), out("bc1qother", 3e8)]),
    tx("c", [out("bc1qother", 1e8)]),
  ];
  const { data } = await read((await add(btc)).id);
  expect(data.fees).toMatchObject([{ network: "Bitcoin", count: 2, usd: expect.closeTo(6.25, 6) }]);

  const solana = (signature: string, payer: string) => ({
    signature,
    accounts: [sol],
    blockTime: time,
    meta: { err: null, fee: 5_000_000, preBalances: [], postBalances: [] },
    transaction: { message: { accountKeys: [{ pubkey: payer }], instructions: [] } },
  });
  fake.state.solanaPast = [solana("x", sol), solana("y", "somebody")];
  expect((await read((await add(sol)).id)).data.fees).toMatchObject([
    { network: "Solana", count: 1, usd: expect.closeTo(0.25, 6) },
  ]);
});

it("counts old fees on Optimism, which don't say what gas cost there", async () => {
  const l1Fee = `0x${(1e15).toString(16)}`;
  pay(daysAgo(0), 0, { effectiveGasPrice: undefined, l1Fee }, "optimism");
  const { data } = await read(user.walletId);
  expect(data.unread).toEqual([]);
  expect(data.fees).toMatchObject([{ network: "Optimism", count: 1, usd: expect.closeTo(2) }]);
});

it("asks again when it was too much at once", async () => {
  pay(daysAgo(0), 1_000_000);
  fake.state.alchemyBusy = 9;
  const { data } = await read(user.walletId);
  expect(fake.state.alchemyBusy).toBe(0);
  expect(data).toMatchObject({ unread: [], fees: [{ network: "Ethereum", count: 1 }] });
});
