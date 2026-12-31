import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as read } from "@/app/api/inflation/route";
import { readShopPrices } from "@/lib/index-prices";

setUpTestWorld();

let userId: string;
const buy = (day: string, amount: number, paidUsd: number) =>
  prisma.purchase.create({
    data: { userId, contract: LINK, boughtOn: new Date(day), amount, paidUsd },
  });

beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
  await prisma.asset.create({
    data: {
      contract: LINK,
      name: "Chainlink",
      symbol: "LINK",
      decimals: 18,
      balance: "100000000000000000000",
      priceUsd: 10,
      portfolio: { create: { userId, name: "By hand" } },
    },
  });
});

it("puts what someone made next to what prices did", async () => {
  expect((await answer(read())).data).toBeNull();
  // Half before prices rose by a tenth, and half after.
  await buy("2024-06-05", 50, 400);
  await buy("2025-03-05", 50, 500);
  const { data } = await answer(read());
  expect(data.month).toBe("2025-11-01");
  expect(data.rose).toBeCloseTo(10);
  expect(data.report).toMatchObject({ paidUsd: 900, gainUsd: 100, since: "2024-06-05" });
  expect(data.report.otherGainUsd).toBeCloseTo(40);

  fake.state.pricesDown = true;
  const { error } = await answer(read(), 502);
  expect(error).toMatch(/^Prices in the shops can't be read/);
});

it("goes by the month before when one is missing", () => {
  const month = (date: string, value: string) => ({ date, value });
  const prices = readShopPrices([
    month("2025-09-01", "324.8"),
    month("2025-10-01", "."),
    month("2025-11-01", "324.1"),
  ])!;
  expect([prices.now, prices.month]).toEqual([324.1, "2025-11-01"]);
  expect(["2025-08-31", "2025-09-30", "2025-10-15", "2026-01-05"].map(prices.on)).toEqual([
    null,
    324.8,
    324.8,
    324.1,
  ]);
  expect(readShopPrices([])).toBeNull();
});
