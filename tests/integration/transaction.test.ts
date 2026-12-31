import { beforeEach, expect, it, vi } from "vitest";
import type { TransactionAnswer } from "@/lib/transaction";
import { answer, request } from "../support/http";
import { fake, LINK, setUpTestWorld, tokens, UNI, WALLET } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

import { GET } from "@/app/api/market/transaction/route";

setUpTestWorld();

const OTHER = "0x4444444444444444444444444444444444444444";
const MADE_UP = "0x9999999999999999999999999999999999999999";
const HASH = `0x${"ab".repeat(32)}`;
const TXID = "cd".repeat(32);
const SIGNATURE = "5".repeat(88);
const MOVED = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

const hex = (n: bigint) => `0x${n.toString(16)}`;
const word = (value: string) => `0x${value.replace("0x", "").padStart(64, "0")}`;
const ask = (network: number, hash: string, status = 200) =>
  answer(GET(request(`/?network=${network}&hash=${hash}`)), status);
const read = async (network: number, hash: string): Promise<TransactionAnswer> =>
  (await ask(network, hash)).data;

const move = (contract: string, from: string, to: string, amount: bigint) => ({
  address: contract,
  topics: [MOVED, word(from), word(to)],
  data: word(hex(amount)),
});
const send = (tx: object, receipt: object | null = {}) => {
  fake.state.sent[HASH] = { from: WALLET, to: OTHER, value: "0x0", input: "0x", ...tx };
  if (receipt === null) return;
  fake.state.receipts[HASH] = {
    ...{ from: WALLET, status: "0x1", blockNumber: "0x64", logs: [] },
    // 0.001 of a coin.
    ...{ gasUsed: "0x186a0", effectiveGasPrice: hex(BigInt(1e10)), ...receipt },
  };
};
const short = (data: TransactionAnswer) => data.changes.map((c) => [c.who, c.symbol, c.amount]);

beforeEach(() => {
  fake.state.prices = {
    native: { usd: 2000, change24h: 0, days: 4000 },
    [LINK]: { usd: 8, change24h: 0, days: 4000 },
    [UNI]: { usd: 4, change24h: 0, days: 4000 },
    "coingecko:bitcoin": { usd: 50000, change24h: 0, days: 4000 },
    "coingecko:solana": { usd: 60, change24h: 0, days: 4000 },
  };
});

it("reads a simple payment, on any network", async () => {
  send({ value: hex(tokens(2)) });
  const data = await read(1, HASH);
  expect(data).toMatchObject({ state: "done", sender: WALLET, networkName: "Ethereum", more: 0 });
  expect(short(data)).toEqual([
    [WALLET, "ETH", -2],
    [OTHER, "ETH", 2],
  ]);
  // What it was worth on that day, which was half of today's price.
  expect(data.changes[0].usd).toBe(-2000);
  expect(data.fee).toEqual({ amount: 0.001, symbol: "ETH", usd: 1 });
  expect(data.isIncomplete).toBe(false);
  expect((await read(8453, HASH)).networkName).toBe("Base");
});

it("reads a swap, with the coins that only show in the balance", async () => {
  // 10 LINK for 0.03 ETH.
  send({ to: OTHER, input: "0x12345678" }, { logs: [move(LINK, WALLET, OTHER, tokens(10))] });
  fake.state.aroundBlock[WALLET] = [hex(tokens(1)), hex(tokens(1.029)), "0x5", "0x6"];
  const data = await read(1, HASH);
  expect(short(data).filter(([who]) => who === WALLET)).toEqual(
    expect.arrayContaining([
      [WALLET, "LINK", -10],
      [WALLET, "ETH", 0.03],
    ])
  );
  expect(data.isIncomplete).toBe(false);
  // With another transaction in the same block, nobody can tell which one it came from.
  fake.state.aroundBlock[WALLET][3] = "0x7";
  expect(await read(1, HASH)).toMatchObject({ isIncomplete: true });
});

it("doesn't give a coin that someone made up a value", async () => {
  fake.state.tokenInfo[MADE_UP] = { symbol: "USDC", name: "USD Coin", decimals: 18 };
  fake.state.prices[MADE_UP] = { usd: 1, change24h: 0, days: 4000 };
  send({ to: MADE_UP, input: "0xa9059cbb" }, { logs: [move(MADE_UP, OTHER, WALLET, tokens(5))] });
  const { changes } = await read(1, HASH);
  expect(changes[0]).toMatchObject({ who: WALLET, amount: 5, isKnown: false, usd: null });
});

it("tells when it failed, waits, only gave a permission, or moved nothing", async () => {
  send({ value: hex(tokens(2)) }, { status: "0x0" });
  expect(await read(1, HASH)).toMatchObject({ state: "failed", changes: [], fee: { usd: 1 } });

  const approve = (amount: string) => `0x095ea7b3${word(OTHER).slice(2)}${amount}`;
  send({ to: LINK, input: approve("f".repeat(64)) });
  expect((await read(1, HASH)).permission).toEqual({
    ...{ spender: OTHER, symbol: "LINK", isTakenBack: false, isUnlimited: true },
  });
  send({ to: LINK, input: approve("0".repeat(64)) });
  expect((await read(1, HASH)).permission).toMatchObject({ isTakenBack: true });

  send({ to: LINK }, { logs: [move(LINK, WALLET, OTHER, BigInt(0))] });
  expect(await read(1, HASH)).toMatchObject({ isEmptyMove: true, changes: [] });

  delete fake.state.receipts[HASH];
  expect(await read(1, HASH)).toMatchObject({ state: "waiting", at: null, fee: null });
});

it("reads Bitcoin, with its change and its earliest kind of address", async () => {
  const input = (who: string | undefined, value: number) => ({
    prevout: { scriptpubkey_address: who, value },
  });
  const base = { txid: TXID, fee: 10_000, status: { confirmed: true, block_time: 1_700_000_000 } };
  fake.state.bitcoinSent[TXID] = {
    ...base,
    vin: [input("bc1qme", 1e8), input("bc1qalsome", 5e7)],
    vout: [
      { scriptpubkey_address: "bc1qyou", value: 1.2e8 },
      { scriptpubkey_address: "bc1qnew", value: 2.999e7 },
    ],
  };
  const data = await read(-1, TXID);
  expect(data).toMatchObject({ sender: "bc1qme", mayHaveChange: true, fee: { amount: 0.0001 } });
  expect(data.changes[0].who).toBe("bc1qme");
  expect(data.changes[0].amount).toBeCloseTo(-1.4999);

  fake.state.bitcoinSent[TXID] = {
    ...base,
    vin: [input(undefined, 50e8)],
    vout: [{ value: 10e8 }, { value: 40e8 }],
  };
  expect(short(await read(-1, TXID))).toEqual([
    ["old", "BTC", -50],
    ["", "BTC", 50],
  ]);
});

it("says so when a network doesn't know it, doesn't answer, or it can't be one", async () => {
  const unknown = /^This network doesn't know that transaction/;
  expect((await ask(1, HASH, 404)).error).toMatch(unknown);
  expect((await ask(-1, TXID, 404)).error).toMatch(unknown);
  expect((await ask(-2, SIGNATURE, 404)).error).toMatch(unknown);
  expect((await ask(1, "0x12", 400)).error).toBe("That isn't a transaction");
  await ask(5, HASH, 400);
  fake.state.unreachable.add("bitcoin");
  expect((await ask(-1, TXID, 502)).error).toMatch(/^The network didn't answer/);
});

it("only answers so many questions in a minute", async () => {
  send({});
  for (let i = 0; i < 15; i++) await ask(1, HASH);
  await ask(1, HASH, 429);
});
