import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as remove } from "@/app/api/plans/[id]/route";
import { GET as result } from "@/app/api/plans/result/route";
import { GET as list, POST as add } from "@/app/api/plans/route";
import { MAX_PLANS, sendPlanReminders } from "@/lib/plans";

setUpTestWorld();

const DAY = 24 * 60 * 60 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * DAY).toISOString();
const plan = { contract: LINK, usd: "$1,050", every: "week", startsAt: inDays(1) };
const post = (body: unknown, status = 201) => answer(add(request("/", body)), status);
const ask = (query: Record<string, string>, status = 200) =>
  answer(result(request(`/?${new URLSearchParams(query)}`)), status);
let userId: string;

beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
});

it("says what buying regularly would have made", async () => {
  const query = { contract: LINK, usd: "100", every: "month", years: "1" };
  const { data } = await ask(query);
  // Everything but the last days cost half as much here.
  expect(data.name).toBe("Chainlink");
  expect(data.result).toMatchObject({ times: 13, paidUsd: 1300, onceUsd: 2600 });
  expect(data.result.worthUsd).toBeCloseTo(12 * 200 + 100);
  for (const bad of [{ usd: "0" }, { every: "day" }, { years: "50" }, { contract: "x y" }]) {
    await ask({ ...query, ...bad }, 400);
  }
});

it("reminds someone once each time, until they stop it", async () => {
  const { data } = await post(plan);
  expect(data).toMatchObject([{ name: "Chainlink", usd: 1050, every: "week" }]);
  expect(await sendPlanReminders()).toBe(0);

  const later = new Date(Date.now() + 9 * DAY);
  const sent = await Promise.all([sendPlanReminders(later), sendPlanReminders(later)]);
  expect(sent.sort()).toEqual([0, 1]);
  expect(await prisma.notification.findMany({ where: { userId } })).toMatchObject([
    {
      title: "Your plan: buy $1,050.00 of Chainlink",
      message: "You wanted to be reminded every week. Folioheron never buys anything by itself.",
    },
  ]);
  const [next] = (await answer(list())).data;
  expect(Date.parse(next.nextAt) - Date.parse(plan.startsAt)).toBe(14 * DAY);

  const other = await createUser("0x5555555555555555555555555555555555555555");
  const stop = (id: string) =>
    answer(remove(request("/", undefined), { params: Promise.resolve({ id }) }));
  session.user = { id: other.id, isDemo: false };
  await stop(next.id);
  expect(await prisma.buyingPlan.count()).toBe(1);
  session.user = { id: userId, isDemo: false };
  expect((await stop(next.id)).data).toEqual([]);
});

it("refuses reminders that can't be", async () => {
  for (const bad of [
    { usd: 0 },
    { every: "hour" },
    { startsAt: inDays(-1) },
    { startsAt: inDays(900) },
    { startsAt: null },
    { contract: "0x9999999999999999999999999999999999999999" },
  ]) {
    await post({ ...plan, ...bad }, 400);
  }
  const startsAt = new Date(plan.startsAt);
  await prisma.buyingPlan.createMany({
    data: Array.from({ length: MAX_PLANS }, () => ({
      userId,
      contract: LINK,
      name: "Chainlink",
      usd: 5,
      every: "week",
      startsAt,
      nextAt: startsAt,
    })),
  });
  await post(plan, 400);
});
