import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/crashes/route";
import { type CrashAnswer, guessedShare, leftOf, wayBack } from "@/lib/crash-list";
import { prisma } from "@/lib/prisma";
import { NATIVE } from "@/lib/tokens";
import { answer } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(), status)) as unknown as { data: CrashAnswer; error?: string };

/** How many days ago a day was, the way the pretend price service counts. */
const agoOf = (day: string) =>
  Math.floor(Date.now() / 86_400_000) - Math.floor(Date.parse(day) / 86_400_000);

let walletId = "";
beforeEach(async () => {
  const user = await createUser();
  walletId = user.walletId;
  session.user = { id: user.id, isDemo: false };
});

const hold = (coins: Array<[string, string, number]>) =>
  prisma.asset.createMany({
    data: coins.map(([contract, symbol, amount]) => ({
      contract,
      symbol,
      balance: tokens(amount).toString(),
      walletId,
      decimals: 18,
      chainId: 1,
    })),
  });

it("has nothing to say about an empty portfolio", async () => {
  expect((await read()).data).toEqual({ totalUsd: 0, crashes: [] });
});

it("gives each coin its own fall, and Ethereum's to one that is newer", async () => {
  await hold([
    [LINK, "LINK", 30],
    [UNI, "UNI", 25],
  ]);
  const bottom = agoOf("2022-11-22");
  fake.state.prices = {
    // Ethereum lost 80% in the crash of 2022, Chainlink half.
    [NATIVE]: { usd: 2000, change24h: 0, daily: (ago: number) => (ago === bottom ? 200 : 1000) },
    [LINK]: { usd: 10, change24h: 0, daily: (ago: number) => (ago === bottom ? 5 : 10) },
    [UNI]: { usd: 4, change24h: 0, daily: () => 0 },
  };
  const { data } = await read();
  expect(data.totalUsd).toBe(400);
  expect(data.crashes.map((c) => c.id)).toEqual(["2025", "2021", "2020", "2017"]);
  const { coins } = data.crashes[1];
  expect(coins).toMatchObject([
    { coin: { contract: LINK }, valueUsd: 300, change: -50, isGuess: false },
    { coin: { contract: UNI }, valueUsd: 100, isGuess: true },
  ]);
  expect(coins[1].change).toBeCloseTo(-80, 6);
  expect(leftOf(coins)).toBeCloseTo(170, 6);
  expect(guessedShare(coins)).toBe(25);
  expect(wayBack(400, 100)).toBe(300);
});

it("says so when past prices can't be read", async () => {
  await hold([[LINK, "LINK", 30]]);
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
  expect((await read(502)).error).toContain("Past prices");
});
