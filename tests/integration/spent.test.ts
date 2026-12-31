import { beforeEach, expect, it, vi } from "vitest";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { POST as add } from "@/app/api/purchases/route";
import { PUT as change } from "@/app/api/purchases/[id]/route";
import { GET as read } from "@/app/api/spent/route";
import { prisma } from "@/lib/prisma";
import { readTaxReport } from "@/lib/purchases";

setUpTestWorld();

let userId: string;
beforeEach(async () => {
  userId = (await createUser()).id;
  session.user = { id: userId, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
  await prisma.purchase.create({
    data: { userId, contract: LINK, boughtOn: new Date("2025-01-05"), amount: 10, paidUsd: 50 },
  });
});

it("keeps how coins left, and leaves a gift out of a US report", async () => {
  expect((await answer(read())).data.spent).toEqual([]);
  const body = { contract: LINK, kind: "SELL", boughtOn: "2025-03-01", amount: "2", paid: "16" };
  const paid = await answer(add(request("/api/purchases", { ...body, spentAs: "paid" })), 201);
  await answer(
    add(request("/api/purchases", { ...body, boughtOn: "2025-04-01", spentAs: "gift" })),
    201
  );
  await answer(
    add(request("/api/purchases", { ...body, boughtOn: "2025-05-01", spentAs: "stolen" })),
    201
  );

  const { data } = await answer(read());
  expect(data).toMatchObject({ paidUsd: 16, givenUsd: 16, thenUsd: 32, nowUsd: 40 });
  expect(
    data.spent.map((t: { spentAs: string; gainUsd: number }) => [t.spentAs, t.gainUsd])
  ).toEqual([
    ["gift", null],
    ["paid", 6],
  ]);
  const days = async (method: "first" | "average") =>
    (await readTaxReport(userId, 2025, method)).lots.map((lot) => lot.soldOn);
  expect(await days("first")).toEqual(["2025-03-01", "2025-05-01"]);
  expect(await days("average")).toEqual(["2025-03-01", "2025-04-01", "2025-05-01"]);

  // It was a plain sale after all.
  const params = Promise.resolve({ id: paid.data.id });
  await answer(change(request("/api/purchases", { ...body, spentAs: null }, "PUT"), { params }));
  expect((await answer(read())).data.spent).toHaveLength(1);
});

it("shows nobody what another one spent", async () => {
  await prisma.purchase.create({
    data: {
      userId,
      contract: LINK,
      kind: "SELL",
      spentAs: "gift",
      boughtOn: new Date("2025-02-05"),
      amount: 1,
      paidUsd: 5,
    },
  });
  session.user = { id: (await createUser(LINK)).id, isDemo: false };
  expect((await answer(read())).data.spent).toEqual([]);
});
