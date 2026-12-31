import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as remove } from "@/app/api/sell-steps/[id]/route";
import { GET as list, POST as add } from "@/app/api/sell-steps/route";
import { sumUp } from "@/lib/sell-plan";
import { MAX_STEPS, tellSellSteps } from "@/lib/sell-steps";

setUpTestWorld();

const post = (body: unknown, status = 201) => answer(add(request("/", body)), status);
const setPrice = (usd: number) => {
  fake.state.prices = { [LINK]: { usd, change24h: 0 } };
};
let userId: string;

beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
  setPrice(10);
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

it("tells someone once when a price is reached", async () => {
  await post({ contract: LINK, price: 30, amount: 25 });
  const { data } = await post({ contract: LINK, price: 20, amount: 10 });
  expect(data.held).toMatchObject([{ coin: { name: "Chainlink" }, amount: 100, priceUsd: 10 }]);
  expect(data.steps).toMatchObject([
    { price: 20, amount: 10, toldAt: null },
    { price: 30, amount: 25, toldAt: null },
  ]);
  expect(await tellSellSteps()).toBe(0);

  setPrice(21);
  const told = await Promise.all([tellSellSteps(), tellSellSteps()]);
  expect(told.sort()).toEqual([0, 1]);
  expect(await prisma.notification.findMany({ where: { userId } })).toMatchObject([
    {
      title: "Chainlink reached $20.00",
      message:
        "Your plan was to sell 10 LINK at this price. Folioheron never sells anything by itself.",
    },
  ]);
  expect((await answer(list())).data.steps[0].toldAt).not.toBeNull();
});

it("lets only its owner remove one", async () => {
  const { data } = await post({ contract: LINK, price: 30, amount: 25 });
  const take = () =>
    answer(remove(request("/", undefined), { params: Promise.resolve({ id: data.steps[0].id }) }));
  const other = await createUser("0x5555555555555555555555555555555555555555");
  session.user = { id: other.id, isDemo: false };
  await take();
  expect(await prisma.sellStep.count()).toBe(1);
  session.user = { id: userId, isDemo: false };
  expect((await take()).data.steps).toEqual([]);
});

it("refuses steps that can't be", async () => {
  const step = { contract: LINK, price: 30, amount: 25 };
  for (const bad of [
    { price: 0 },
    { price: 9 },
    { price: "30" },
    { amount: -1 },
    { amount: 1e300 },
    { contract: "0x9999999999999999999999999999999999999999" },
    { contract: { not: "" } },
  ]) {
    await post({ ...step, ...bad }, 400);
  }
  await prisma.sellStep.createMany({
    data: Array.from({ length: MAX_STEPS }, () => ({ ...step, userId, name: "L", symbol: "L" })),
  });
  await post(step, 400);
});

it("adds up what a plan brings in", () => {
  const steps = [
    { price: 20, amount: 10 },
    { price: 30, amount: 25 },
  ];
  expect(sumUp(steps, 100)).toEqual({ amount: 35, usd: 950, left: 65, isTooMuch: false });
  expect(sumUp(steps, 30)).toMatchObject({ left: 0, isTooMuch: true });
});
