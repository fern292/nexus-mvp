import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { encodeFunctionData, erc20Abi, parseAbi } from "viem";
import type { Permission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readPermissions } from "@/app/api/wallets/[id]/permissions/route";

setUpTestWorld();

const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const USDC_ON_BASE = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913";
const PICTURES = "0x4444444444444444444444444444444444444444";
const APP = "0x5555555555555555555555555555555555555555";
const THIEF = "0x6666666666666666666666666666666666666666";
const UNISWAP = "0xe592427a0aece92de3edee1f18e0157c05861564";
const MOST = BigInt(2) ** BigInt(256) - BigInt(1);

const read = (id: string, status = 200) =>
  answer(readPermissions(request("/"), { params: Promise.resolve({ id }) }), status);

let calls = 0;
/** A call from the wallet to a contract that moved nothing by itself. */
const call = (to: string, input: string, day = "2025-03-01", network?: string) => {
  const hash = `0x${(++calls).toString(16).padStart(64, "0")}`;
  fake.state.inputs[hash] = input;
  const list = network ? (fake.state.transfersElsewhere[network] ??= []) : fake.state.transfers;
  list.unshift({
    hash,
    from: WALLET,
    to,
    category: "external",
    rawContract: { value: "0x0", address: null, decimal: "0x12" },
    metadata: { blockTimestamp: `${day}T10:00:00.000Z` },
  });
  return hash;
};
const approve = (spender: string, amount: bigint) =>
  encodeFunctionData({
    abi: erc20Abi,
    functionName: "approve",
    args: [spender as `0x${string}`, amount],
  });

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  process.env.ALCHEMY_API_KEY = "secret-key";
  fake.state.tokenInfo[LINK] = { symbol: "LINK", name: "Chainlink", decimals: 18 };
  fake.state.tokenInfo[USDC] = { symbol: "USDC", name: "USD Coin", decimals: 6 };
  fake.state.tokenInfo[USDC_ON_BASE] = { symbol: "USDC", name: "USD Coin", decimals: 6 };
  fake.state.accounts[APP] = { code: "0x60" };
  fake.state.accounts[UNISWAP] = { code: "0x60" };
});
afterEach(() => {
  delete process.env.ALCHEMY_API_KEY;
});

it("says who may still take coins, how much, and which one is a person", async () => {
  await prisma.asset.createMany({
    data: [
      { contract: LINK, balance: "10000000000000000000", decimals: 18, valueUsd: 80 },
      { contract: USDC, balance: "100000000", decimals: 6, valueUsd: 100 },
    ].map((a) => ({ ...a, walletId: user.walletId })),
  });
  const key = (coin: string, spender: string) => `${coin} ${WALLET} ${spender}`;
  call(LINK, approve(APP, BigInt(1)));
  call(LINK, approve(THIEF, MOST));
  // This one was canceled later on, and nothing is left of it.
  call(USDC, approve(APP, MOST));
  call(USDC_ON_BASE, approve(APP, BigInt(7e6)), "2025-03-02", "base");
  fake.state.collections.add(PICTURES);
  fake.state.tokenInfo[PICTURES] = { symbol: "PIC", name: "Pictures", decimals: 0 };
  call(
    PICTURES,
    encodeFunctionData({
      abi: parseAbi(["function setApprovalForAll(address operator, bool approved)"]),
      args: [APP, true],
    })
  );
  // Neither a coin nor a permission.
  call(APP, "0x12345678");
  Object.assign(fake.state.allowed, {
    [key(LINK, APP)]: BigInt(4e18),
    [key(LINK, THIEF)]: MOST,
    // Only signed for, so no call says so.
    [key(USDC, UNISWAP)]: BigInt(1e9),
    [`base:${key(USDC_ON_BASE, APP)}`]: BigInt(7e6),
    [key(PICTURES, APP)]: BigInt(1),
  });

  const { data } = await read(user.walletId);
  expect(data).toMatchObject({ unread: [], since: null, isExample: false });
  expect(
    data.permissions.map((p: Permission) =>
      [p.network, p.symbol, p.app, p.amount, p.atRiskUsd, p.isPerson && "person"].join(" ")
    )
  ).toEqual([
    "Ethereum LINK   80 person",
    "Ethereum USDC Uniswap 1000 100 false",
    "Ethereum LINK  4 32 false",
    "Ethereum Pictures   0 false",
    "Base USDC  7 0 false",
  ]);
});

it("says so when a network doesn't answer or a wallet did too much", async () => {
  fake.state.unreachable.add("base");
  expect((await read(user.walletId)).data).toMatchObject({ permissions: [], unread: ["Base"] });

  for (let i = 0; i < 210; i++)
    call(LINK, approve(APP, BigInt(1)), i < 10 ? "2024-01-01" : "2025-05-05");
  expect((await read(user.walletId)).data).toMatchObject({ since: "2025-05-05" });

  fake.state.rpcDown = true;
  expect((await read(user.walletId, 502)).error).toContain("just now");
});

it("only reads someone's own wallets, on networks that have permissions", async () => {
  const bitcoin = await prisma.wallet.create({
    data: { userId: user.id, address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" },
  });
  await read(bitcoin.id, 400);
  const other = await createUser("0x7777777777777777777777777777777777777777");
  await read(other.walletId, 404);
  delete process.env.ALCHEMY_API_KEY;
  await read(user.walletId, 503);
});
