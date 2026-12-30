import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/family-sheet/route";
import type { SheetPlace } from "@/lib/family-sheet";
import { prisma } from "@/lib/prisma";
import { answer } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

setUpTestWorld();

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 }, [UNI]: { usd: 4, change24h: 0 } };
});
const read = async () => ((await answer(GET())) as unknown as { data: SheetPlace[] }).data;
const asset = (contract: string, amount: number, chainId = 1) => ({
  contract,
  symbol: contract.slice(0, 5),
  balance: tokens(amount).toString(),
  decimals: 18,
  chainId,
});

it("says what is in each wallet and each portfolio kept by hand", async () => {
  await prisma.asset.createMany({
    data: [
      { ...asset(LINK, 2), walletId: user.walletId },
      // The same coin on another network is the same coin.
      { ...asset(LINK, 1, 8453), walletId: user.walletId },
      // Worth 40 cents, and one that nobody knows the price of, as people get sent.
      { ...asset(UNI, 0.1), walletId: user.walletId },
      { ...asset("0x7777777777777777777777777777777777777777", 5), walletId: user.walletId },
    ],
  });
  await prisma.portfolio.create({
    data: {
      userId: user.id,
      name: "Coinbase",
      isSynced: false,
      assets: {
        create: [asset(UNI, 100), asset("0x8888888888888888888888888888888888888888", 5)],
      },
    },
  });
  const [first, second, ...others] = await read();
  expect(others).toEqual([]);
  // What someone typed in themselves is there, whether it has a price or not.
  expect(first).toMatchObject({ name: "Coinbase", address: null, totalUsd: 400, smaller: 0 });
  expect(first.coins.map((c) => [c.amount, c.valueUsd])).toEqual([
    [100, 400],
    [5, null],
  ]);
  expect(second).toMatchObject({ network: null, coins: [{ amount: 3, valueUsd: 30 }], smaller: 2 });
  expect(second.address).toMatch(/^0x/);
});

it("is empty without coins", async () => expect(await read()).toEqual([]));
