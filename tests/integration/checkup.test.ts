import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/checkup/route";
import { type Checkup, groupAlike, worstDay } from "@/lib/checkup-notes";
import { alike, dailyMoves, daysBefore } from "@/lib/price-moves";
import { getMarket } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { answer } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, UNI } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(), status)) as unknown as { data: Checkup; error?: string };

describe("the arithmetic", () => {
  const days = daysBefore(4, Date.parse("2026-03-02T05:00:00Z"));
  const coin = (name: string, share: number, moves: Array<number | null>) => ({
    coin: { contract: name, id: null, symbol: name, name },
    share,
    moves,
  });
  const wave = (shift: number, step = 1) =>
    Array.from({ length: 60 }, (_, i) => Math.sin(i * step + shift) / 20);

  it("lists the days before today, and the moves between them", () => {
    expect(days).toEqual(["2026-02-26", "2026-02-27", "2026-02-28", "2026-03-01"]);
    const prices = new Map([
      [days[0], 10],
      [days[1], 11],
      [days[3], 9],
    ]);
    const moves = dailyMoves(days, prices);
    expect(moves[0]).toBeCloseTo(0.1, 9);
    expect(moves.slice(1)).toEqual([null, null]);
  });

  it("knows how alike two coins move", () => {
    expect(alike(wave(0), wave(0))).toBeCloseTo(1, 9);
    expect(alike(wave(0), wave(Math.PI))).toBeCloseTo(-1, 9);
    expect(Math.abs(alike(wave(0), wave(0, 1.7))!)).toBeLessThan(0.3);
    expect(alike(wave(0).slice(0, 40), wave(0))).toBeNull();
    expect(
      alike(
        wave(0),
        wave(0).map(() => 0)
      )
    ).toBeNull();
  });

  it("only groups coins that all move alike", () => {
    // Each is like its neighbor, but the first and last aren't like each other.
    const [a, b, c] = [coin("a", 40, wave(0)), coin("b", 30, wave(0.55)), coin("c", 20, wave(1.1))];
    expect(alike(b.moves, c.moves)).toBeGreaterThan(0.8);
    expect(alike(a.moves, c.moves)).toBeLessThan(0.8);
    const groups = groupAlike([a, b, c, coin("d", 5, wave(0, 1.7))]);
    expect(groups.map((g) => [g.coins.map((x) => x.name).join(), g.share])).toEqual([["a,b", 70]]);
  });

  it("finds the worst day, and skips days on which too little is known", () => {
    const own = days.slice(1);
    const coins = [coin("a", 75, [-0.1, -0.5, 0.2]), coin("b", 25, [0.1, null, -0.4])];
    expect(worstDay(coins, own)?.day).toBe(own[0]);
    expect(worstDay(coins, own)?.percent).toBeCloseTo(-5, 9);
    expect(worstDay([coin("a", 100, [0.1, 0, 0.2])], own)).toBeNull();
  });
});

describe("someone's coins", () => {
  let walletId: string;
  let userId: string;
  beforeEach(async () => {
    ({ id: userId, walletId } = await createUser());
    session.user = { id: userId, isDemo: false };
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

  it("sees what is large, what moves together and what stays at $1", async () => {
    const wavy = (usd: number) => (ago: number) => usd * (ago === 5 ? 0.8 : 1 + (ago % 3) / 100);
    fake.state.prices = {
      [LINK]: { usd: 10, change24h: 0, daily: wavy(10) },
      [UNI]: { usd: 4, change24h: 0, daily: wavy(4) },
      [USDC]: { usd: 1, change24h: 0, past: 1 },
    } as typeof fake.state.prices;
    await hold([
      [LINK, "LINK", 60],
      [UNI, "UNI", 50],
      [USDC, "USDC", 200],
    ]);
    await prisma.target.create({ data: { userId, contract: UNI, percent: 60 } });
    const { data } = await read();
    expect(data).toMatchObject({ totalUsd: 1000, count: 3, dangers: [], stableShare: 20 });
    expect(data.largest).toMatchObject({ coin: { contract: LINK }, share: 60, isStable: false });
    expect(data.groups).toMatchObject([
      { coins: [{ contract: LINK }, { contract: UNI }], share: 80 },
    ]);
    expect(data.worst?.day).toBe(daysBefore(5)[0]);
    // Down a fifth from the day before, in four fifths of it.
    expect(data.worst?.percent).toBeCloseTo((0.8 / 1 - 1) * 80, 0);
    expect(data.drifted.map((c) => c.contract)).toEqual([UNI]);
    expect(data.knownShare).toBeCloseTo(100, 9);
  });

  it("calls a coin small by what all of it is worth, not by the list it is missing from", async () => {
    const [WBTC, MASK] = [
      "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
      "0x69af81e73a73b40adf4f3d4223cd9b1ece623074",
    ];
    fake.state.prices = {
      [LINK]: { usd: 10, change24h: 0 },
      [WBTC]: { usd: 100, change24h: 0 },
      [MASK]: { usd: 2, change24h: 0 },
    };
    await getMarket();
    await hold([
      [LINK, "LINK", 5],
      [WBTC, "WBTC", 1],
      [MASK, "MASK", 25],
    ]);
    const { data } = await read();
    expect(data.small).toMatchObject({ coins: [{ contract: MASK }], share: 25 });
    // Without the values nothing is said, rather than something wrong.
    await prisma.marketData.delete({ where: { key: "caps" } });
    fake.state.marketDown = true;
    expect((await read()).data.small).toBeNull();
  });

  it("warns about coins of which many more are to come", async () => {
    fake.state.prices = { [LINK]: { usd: 10, change24h: 0 }, [UNI]: { usd: 4, change24h: 0 } };
    await hold([
      [LINK, "LINK", 60],
      [UNI, "UNI", 50],
    ]);
    // Before the market was read nothing is known.
    expect((await read()).data.toCome).toEqual([]);
    await getMarket();
    const { toCome } = (await read()).data;
    expect(toCome).toMatchObject([{ coin: { contract: LINK }, share: 75, isLocked: false }]);
    expect(toCome[0].percent).toBeCloseTo(30, 0);
  });

  it("has nothing to say without coins, and says so when past prices are away", async () => {
    expect((await read()).data).toMatchObject({ count: 0, largest: null, groups: [], worst: null });
    fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
    await hold([[LINK, "LINK", 1]]);
    await read();
    expect((await read()).data.largest?.share).toBe(100);
    fake.state.pricesDown = true;
    expect((await read(502)).error).toContain("Past prices can't be read");
  });
});
