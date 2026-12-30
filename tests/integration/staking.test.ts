import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/market/staking/route";
import { prisma } from "@/lib/prisma";
import { storedStaking } from "@/lib/read-staking";
import {
  afterYear,
  eatenBy,
  readStakingQuestion,
  type StakingAnswer,
  stakingPath,
} from "@/lib/staking";
import { answer, request } from "../support/http";
import { fake, setUpTestWorld } from "../support/setup";

vi.mock("next-auth", () => ({ getServerSession: async () => null }));

setUpTestWorld();

const read = async (status = 200) =>
  (await answer(GET(request("/")), status)) as unknown as { data: StakingAnswer; error?: string };
const age = (days: number) =>
  prisma.marketData.update({
    where: { key: "staking" },
    data: {
      fetchedAt: new Date(Date.now() - days * 86_400_000),
      startedAt: new Date(Date.now() - days * 86_400_000),
    },
  });

describe("the arithmetic", () => {
  it("adds a year of rewards, and what the price did", () => {
    expect(afterYear(1000, 5, 0).staked).toBeCloseTo(1050);
    const fallen = afterYear(1000, 5, -50);
    expect(fallen.without).toBeCloseTo(500);
    expect(fallen.staked).toBeCloseTo(525);
    expect(fallen.profit).toBeCloseTo(-475);
  });

  it("knows the drop after which nothing is left of the rewards", () => {
    expect(afterYear(1000, 25, -eatenBy(25)).profit).toBeCloseTo(0);
    expect(eatenBy(25)).toBeCloseTo(20);
    expect(eatenBy(0)).toBe(0);
  });
});

describe("an address with a question in it", () => {
  it("opens the same calculation again", () => {
    const asked = { coin: "solana", amount: 250.5, code: "EUR", rate: 0 } as const;
    const query = Object.fromEntries(new URL(stakingPath(asked), "https://x.test").searchParams);
    expect(readStakingQuestion(query)).toEqual(asked);
  });

  it("leaves out what makes no sense", () => {
    expect(readStakingQuestion({ coin: "dogecoin", rate: "-3", amount: "abc" })).toEqual({});
    expect(readStakingQuestion({ coin: ["solana"], rate: "5000" })).toEqual({});
  });
});

describe("the rates", () => {
  it("are the middle one of the services, and leave out lending and other networks", async () => {
    const { rates } = (await read()).data;
    expect(rates).toEqual([
      {
        coin: "ethereum",
        rate: 2.3,
        low: 2.2,
        high: 2.8,
        services: ["Lido", "Binance", "Rocket Pool"],
      },
      { coin: "solana", rate: 5.5, low: 5, high: 6, services: ["Jito", "Marinade"] },
    ]);
    expect((await storedStaking())?.rates).toEqual(rates);
  });

  it("are asked for once a day, and older ones do while the service is down", async () => {
    const first = (await read()).data;
    fake.state.pricesDown = true;
    expect((await read()).data.at).toBeCloseTo(first.at, -3);
    await age(2);
    expect((await read()).data.rates).toEqual(first.rates);
  });

  it("aren't shown when they are weeks old", async () => {
    await read();
    await age(20);
    expect(await storedStaking()).toBeNull();
    fake.state.pricesDown = true;
    expect((await read(502)).error).toMatch(/type one yourself/);
  });
});
