import { beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as read, POST as sendNow, PUT as change } from "@/app/api/summary/route";
import { sendDueSummaries } from "@/lib/weekly-summary";

setUpTestWorld();

const MONDAY = new Date("2026-12-28T15:00:00Z");
const put = (zone: unknown, status = 200) => answer(change(request("/", { zone }, "PUT")), status);

beforeEach(async () => {
  const { id, walletId } = await createUser();
  session.user = { id, isDemo: false };
  await prisma.asset.create({
    data: {
      walletId,
      contract: LINK,
      symbol: "LINK",
      name: "Chainlink",
      decimals: 18,
      balance: tokens(10).toString(),
      chainId: 1,
    },
  });
  fake.state.prices = { [LINK]: { usd: 8, change24h: 1 } };
});

it("is off at first, and goes out once a week when it is on", async () => {
  expect((await answer(read())).data).toEqual({ isOn: false });
  expect(await sendDueSummaries(MONDAY)).toBe(0);

  await put("Mars/Base", 400);
  expect((await put("America/New_York")).data).toEqual({ isOn: true });
  expect(await sendDueSummaries(new Date("2026-12-28T10:00:00Z"))).toBe(0); // five in the morning
  // Two runs at the same time still send one.
  const both = await Promise.all([sendDueSummaries(MONDAY), sendDueSummaries(MONDAY)]);
  expect(both.sort()).toEqual([0, 1]);
  expect(await sendDueSummaries(new Date("2026-12-29T15:00:00Z"))).toBe(0);
  expect(await prisma.notification.findMany()).toMatchObject([
    {
      title: "Your week: up 100.0%",
      message: "Your coins are worth $80.00, $40.00 more than a week ago. Up most: LINK +100.00%.",
    },
  ]);
  expect(await sendDueSummaries(new Date("2027-01-04T15:00:00Z"))).toBe(1);

  await put(null);
  expect(await sendDueSummaries(new Date("2027-01-11T15:00:00Z"))).toBe(0);
});

it("tries again after prices couldn't be read", async () => {
  await put("America/New_York");
  await sendDueSummaries(new Date("2026-12-21T15:00:00Z"));
  fake.state.pricesDown = true;
  expect(await sendDueSummaries(MONDAY)).toBe(0);
  fake.state.pricesDown = false;
  expect(await sendDueSummaries(MONDAY)).toBe(1);
});

it("can be sent right away", async () => {
  await answer(sendNow(), 201);
  expect(await prisma.notification.count()).toBe(1);
  await prisma.asset.deleteMany();
  await answer(sendNow(), 409);
});
