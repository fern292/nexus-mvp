import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readHistory } from "@/app/api/wallets/[id]/history/route";
import { GET as listWallets } from "@/app/api/wallets/route";

setUpTestWorld();

const POOL = "0x00000000000000000000000000000000000000cc";
const swap = (n: number) => {
  const about = {
    blockNum: `0x${n.toString(16)}`,
    hash: `0x${n}`,
    metadata: { blockTimestamp: "2025-03-14T10:00:00.000Z" },
  };
  const hex = (amount: number) => `0x${tokens(amount).toString(16)}`;
  return [
    {
      ...about,
      from: WALLET,
      to: POOL,
      category: "external",
      rawContract: { value: hex(1), address: null, decimal: "0x12" },
    },
    {
      ...about,
      from: POOL,
      to: WALLET,
      category: "erc20",
      rawContract: { value: hex(200), address: LINK, decimal: "0x12" },
    },
  ];
};
const read = (id: string, status = 200) =>
  answer(readHistory(request("/"), { params: Promise.resolve({ id }) }), status);

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  process.env.ALCHEMY_API_KEY = "secret-key";
});
afterEach(() => {
  delete process.env.ALCHEMY_API_KEY;
});

it("finds what a wallet swapped, without saving it", async () => {
  fake.state.transfers = swap(5);
  const { data } = await read(user.walletId);
  expect(data).toMatchObject({
    trades: [
      { kind: "SELL", symbol: "ETH", amount: 1, day: "2025-03-14" },
      { kind: "BUY", symbol: "LINK", amount: 200, contract: LINK },
    ],
    received: [],
    since: null,
  });
  expect(await prisma.purchase.count()).toBe(0);
  expect((await answer(listWallets())).data).toMatchObject([{ hasHistory: true }]);
});

it("goes on to the next page, and stops in a wallet that did too much", async () => {
  fake.state.transfers = Array.from({ length: 1500 }, (_, i) => swap(9000 - i)).flat();
  expect((await read(user.walletId)).data).toMatchObject({ since: null });
  fake.state.transfers = Array.from({ length: 5001 }, (_, i) => swap(9000 - i)).flat();
  const { trades, since } = (await read(user.walletId)).data;
  expect(since).toBe("2025-03-14");
  // The oldest block that was read may not be complete.
  expect(trades).toHaveLength(2 * 4999);
});

it("is only for their own wallets, and needs a key", async () => {
  const other = await createUser("0x4444444444444444444444444444444444444444");
  await read(other.walletId, 404);
  fake.state.rpcDown = true;
  expect(JSON.stringify(await read(user.walletId, 502))).not.toContain("secret-key");
  delete process.env.ALCHEMY_API_KEY;
  await read(user.walletId, 503);
  expect((await answer(listWallets())).data).toMatchObject([{ hasHistory: false }]);
});
