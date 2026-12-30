import { isAddress } from "viem";
import { beforeEach, expect, it, vi } from "vitest";
import { es } from "@/lib/es";
import { checkFamous, findMoves } from "@/lib/famous";
import { FAMOUS } from "@/lib/famous-list";
import { fr } from "@/lib/fr";
import { translateSentence } from "@/lib/language";
import { prisma } from "@/lib/prisma";
import { pt } from "@/lib/pt";
import { answer, request } from "../support/http";
import { createUser, fake, setUpTestWorld, tokens, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

import { GET as list } from "@/app/api/famous/route";
import { GET as one } from "@/app/api/famous/[id]/route";
import { DELETE as unfollow, PUT as follow } from "@/app/api/famous/[id]/follow/route";
import { GET as latest } from "@/app/api/famous/moves/route";
import { GET as follows } from "@/app/api/famous/follows/route";
import { GET as backup, POST as restore } from "@/app/api/backup/route";

setUpTestWorld();

const BTC = "coingecko:bitcoin";
const TETHER = FAMOUS.find((o) => o.id === "tether")!.bitcoin![0];
const [COLD, OTHER_COLD] = FAMOUS.find((o) => o.id === "bitfinex")!.ethereum!;
const TREASURY = FAMOUS.find((o) => o.id === "uniswap")!.ethereum![0];
const coins = (n: number) => n * 1e8;
let user: Awaited<ReturnType<typeof createUser>>;

/** The next scheduled look, without waiting for it. */
async function look() {
  await prisma.marketData.updateMany({ data: { startedAt: new Date(0) } });
  return checkFamous();
}
const at = (id: string) => ({ params: Promise.resolve({ id }) });
const get = request("/");
const put = (minUsd: number) => request("/", { minUsd }, "PUT");
const read = async (id: string) => (await answer(one(get, at(id)))).data;
const told = async () =>
  (await prisma.notification.findMany({ orderBy: { createdAt: "asc" } })).map((n) => n.message);
const moves = () => prisma.famousMove.count();

beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  fake.state.prices = {
    native: { usd: 2_000, change24h: 0 },
    [BTC]: { usd: 50_000, change24h: 0 },
    [UNI]: { usd: 5, change24h: 0 },
  };
  fake.state.bitcoin[TETHER] = coins(1_000);
  fake.state.wallets[COLD] = { eth: tokens(10_000), tokens: {} };
  fake.state.wallets[OTHER_COLD] = { eth: tokens(0), tokens: {} };
  fake.state.wallets[TREASURY] = { eth: tokens(0), tokens: { [UNI]: tokens(1_000_000) } };
});

it("only lists addresses that can exist, each once, with where the owner says so", () => {
  const all = FAMOUS.flatMap((o) => [
    ...(o.bitcoin ?? []),
    ...(o.ethereum ?? []),
    ...(o.arbitrum ?? []),
  ]);
  expect(new Set(all).size).toBe(all.length);
  for (const owner of FAMOUS) {
    expect(owner.source).toMatch(/^https:\/\//);
    for (const words of [es, pt, fr]) expect(words[owner.what], owner.id).toBeTruthy();
    for (const a of [...(owner.ethereum ?? []), ...(owner.arbitrum ?? [])]) {
      expect(isAddress(a) && a === a.toLowerCase(), a).toBe(true);
    }
  }
});

it("shows anyone what they hold, the richest first", async () => {
  session.user = null;
  const body = await answer(list(get));
  expect(body.data.map((o: { id: string }) => o.id).slice(0, 3)).toEqual([
    "tether",
    "bitfinex",
    "uniswap",
  ]);
  expect(body.data[0]).toMatchObject({ totalUsd: 50_000_000, lastMove: null });
  expect(await read("uniswap")).toMatchObject({
    totalUsd: 5_000_000,
    coins: [{ contract: UNI, symbol: "UNI", amount: 1_000_000, valueUsd: 5_000_000 }],
    moves: [],
  });
  await answer(one(get, at("nobody")), 404);
  await answer(follow(put(1_000_000), at("tether")), 401);
});

it("tells followers when a lot leaves or comes in", async () => {
  await follow(put(1_000_000), at("tether"));
  await follow(put(10_000_000), at("bitfinex"));
  // What is there at the first look didn't just arrive.
  expect(await look()).toBe(0);
  expect(await moves()).toBe(0);

  fake.state.bitcoin[TETHER] = coins(900);
  fake.state.wallets[COLD].eth = tokens(9_000);
  expect(await look()).toBe(1);
  const said = "100 BTC, worth $5,000,000.00, left its wallets.";
  expect(await told()).toEqual([said]);
  expect(translateSentence(es, said)).toBe(
    "Salieron 100 BTC de sus billeteras, por valor de $5,000,000.00."
  );
  // Two million is less than this person wants to hear about, but the page has it.
  expect((await read("bitfinex")).moves).toMatchObject([{ amount: -1_000, valueUsd: -2_000_000 }]);

  fake.state.bitcoin[TETHER] = coins(1_100);
  await look();
  expect((await told())[1]).toBe("200 BTC, worth $10,000,000.00, came into its wallets.");
  await look();
  expect(await moves()).toBe(3);
});

it("lists the latest moves of all of them together, for anyone", async () => {
  await look();
  fake.state.bitcoin[TETHER] = coins(700);
  await look();
  fake.state.wallets[COLD].eth = tokens(11_000);
  await look();
  await prisma.famousMove.create({
    data: { famousId: "no-longer-listed", contract: BTC, amount: 900, valueUsd: 45_000_000 },
  });
  session.user = null;
  const from = async (usd: string, status = 200) =>
    (await answer(latest(request(`/?from=${usd}`)), status)).data;
  expect((await answer(latest(get))).data).toMatchObject([
    { famousId: "bitfinex", symbol: "ETH", amount: 1_000, valueUsd: 2_000_000 },
    { famousId: "tether", symbol: "BTC", amount: -300, valueUsd: -15_000_000 },
  ]);
  expect(await from("10000000")).toMatchObject([{ famousId: "tether" }]);
  expect(await from("100000000")).toEqual([]);
  await from("5", 400);
  await from("much", 400);
});

it("makes nothing of prices, small moves, and moves between an owner's own wallets", async () => {
  await look();
  fake.state.prices[BTC].usd = 90_000;
  fake.state.bitcoin[TETHER] = coins(995);
  fake.state.wallets[COLD].eth = tokens(1_000);
  fake.state.wallets[OTHER_COLD].eth = tokens(9_000);
  await look();
  expect(await moves()).toBe(0);
});

it("doesn't believe one wrong answer, or none", async () => {
  await follow(put(1_000_000), at("tether"));
  await look();
  let asked = 0;
  Object.defineProperty(fake.state.bitcoin, TETHER, {
    configurable: true,
    enumerable: true,
    get: () => (asked++ === 0 ? 0 : coins(1_000)),
  });
  await look();
  expect(asked).toBeGreaterThan(1);
  expect((await read("tether")).totalUsd).toBe(50_000_000);

  fake.state.unreachable.add("bitcoin");
  await look();
  expect((await read("tether")).totalUsd).toBe(50_000_000);
  fake.state.unreachable.clear();
  // It left in the meantime, and is noticed as soon as there are answers again.
  Object.defineProperty(fake.state.bitcoin, TETHER, { value: coins(0) });
  await look();
  expect(await told()).toEqual(["1,000 BTC, worth $50,000,000.00, left its wallets."]);
});

it("knows a coin that is new on the list from one that arrived", () => {
  const after = { [BTC]: "100000000000" };
  expect(findMoves("tether", {}, after, { [BTC]: 50_000 })).toEqual([]);
  expect(findMoves("tether", { [BTC]: "0" }, after, { [BTC]: 50_000 })).toHaveLength(1);
  expect(findMoves("tether", { [BTC]: "0" }, after, {})).toEqual([]);
});

it("remembers whom someone follows, also in a backup", async () => {
  const mine = async () => (await answer(follows())).data;
  await answer(follow(put(5), at("lido")), 400);
  await answer(follow(put(1_000_000), at("x")), 404);
  await follow(put(1_000_000), at("lido"));
  await follow(put(100_000_000), at("lido"));
  expect(await mine()).toEqual({ lido: 100_000_000 });

  const file = await answer(backup());
  expect(file.famous).toEqual([{ id: "lido", minUsd: 100_000_000 }]);
  await unfollow(request("/", {}, "DELETE"), at("lido"));
  expect(await mine()).toEqual({});
  await answer(
    restore(
      request("/", {
        replace: true,
        backup: { ...file, famous: [...file.famous, { id: "gone", minUsd: 1_000_000 }] },
      })
    )
  );
  expect(await mine()).toEqual({ lido: 100_000_000 });
});
