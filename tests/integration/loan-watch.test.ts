import { beforeEach, expect, it, vi } from "vitest";
import { stageOf } from "@/lib/loan";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as remove, PUT as change } from "@/app/api/loans/[id]/route";
import { GET as list, POST as add } from "@/app/api/loans/route";
import { MAX_LOANS, warnAboutLoans } from "@/lib/loan-watch";

setUpTestWorld();

// At $10 a coin the loan is half of what they are worth, and the lender sells at $6.25.
const loan = { contract: LINK, coins: 100, amount: 500, limit: 80, warnAt: 20 };
const post = (body: unknown, status = 201) => answer(add(request("/", body)), status);
const one = (id: string) => ({ params: Promise.resolve({ id }) });
const setPrice = (usd: number) => {
  fake.state.prices = { [LINK]: { usd, change24h: 0 } };
};
const titles = async () =>
  (await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "asc" } })).map(
    (n) => n.title
  );
let userId: string;

beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
  setPrice(10);
});

it("warns once when it gets close, and again when the lender can sell", async () => {
  const { data } = await post(loan);
  expect(data).toMatchObject([{ name: "Chainlink", symbol: "LINK", coins: 100, priceUsd: 10 }]);
  expect(await warnAboutLoans()).toBe(0);

  setPrice(7);
  const told = await Promise.all([warnAboutLoans(), warnAboutLoans()]);
  expect(told.sort()).toEqual([0, 1]);
  expect(await prisma.notification.findFirst({ where: { userId } })).toMatchObject({
    title: "Your Chainlink loan is getting close",
    message:
      "If Chainlink falls another 11%, to $6.25, the lender sells your coins. Paying some back or adding coins gives you more room.",
  });
  expect(await warnAboutLoans()).toBe(0);

  setPrice(6);
  expect(await warnAboutLoans()).toBe(1);
  expect((await titles()).at(-1)).toBe("Your lender can sell your Chainlink now");

  // Once it recovered, the next fall is news again.
  setPrice(10);
  expect(await warnAboutLoans()).toBe(0);
  setPrice(7);
  expect(await warnAboutLoans()).toBe(1);

  // After paying most of it back there is nothing to warn about.
  const id = data[0].id;
  const paid = { coins: 100, amount: 100, limit: 80, warnAt: 20 };
  expect((await answer(change(request("/", paid), one(id)))).data).toMatchObject([{ amount: 100 }]);
  expect(await warnAboutLoans()).toBe(0);
});

it("lets only its owner change or remove one", async () => {
  const id = (await post(loan)).data[0].id;
  const other = await createUser("0x5555555555555555555555555555555555555555");
  session.user = { id: other.id, isDemo: false };
  await answer(change(request("/", { ...loan, amount: 1 }), one(id)), 404);
  await answer(remove(request("/", undefined), one(id)));
  expect(await prisma.watchedLoan.findMany()).toMatchObject([{ amount: 500 }]);
  session.user = { id: userId, isDemo: false };
  expect((await answer(remove(request("/", undefined), one(id)))).data).toEqual([]);
});

it("refuses loans that can't be, and shows them without prices", async () => {
  for (const bad of [
    { coins: 0 },
    { amount: "500" },
    { amount: 1e300 },
    { limit: 101 },
    { warnAt: 33 },
    { contract: "0x9999999999999999999999999999999999999999" },
  ]) {
    await post({ ...loan, ...bad }, 400);
  }
  await prisma.watchedLoan.createMany({
    data: Array.from({ length: MAX_LOANS }, () => ({ ...loan, userId, name: "L", symbol: "L" })),
  });
  await post(loan, 400);
  fake.state.pricesDown = true;
  expect((await answer(list())).data).toHaveLength(MAX_LOANS);
});

it("doesn't warn again and again around the same price", () => {
  expect([stageOf(30, 20, 0), stageOf(20, 20, 0), stageOf(0, 20, 1)]).toEqual([0, 1, 2]);
  expect([stageOf(22, 20, 1), stageOf(26, 20, 1), stageOf(3, 20, 2), stageOf(8, 20, 2)]).toEqual([
    1, 0, 2, 1,
  ]);
});
