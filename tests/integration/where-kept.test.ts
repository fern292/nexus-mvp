import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
import { GET, PUT } from "@/app/api/where-kept/route";
import { prisma } from "@/lib/prisma";
import type { KeptPlace } from "@/lib/where-kept";
import { answer } from "../support/http";
import { createUser, DEMO_ADDRESS, fake, LINK, setUpTestWorld, tokens } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

setUpTestWorld();

let user: Awaited<ReturnType<typeof createUser>>;
let byHand: string;
const link = (amount: number) => ({
  contract: LINK,
  symbol: "LINK",
  balance: tokens(amount).toString(),
  decimals: 18,
  chainId: 1,
});
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  fake.state.prices = { [LINK]: { usd: 10, change24h: 0 } };
  await prisma.asset.create({ data: { ...link(3), walletId: user.walletId } });
  const { id } = await prisma.portfolio.create({
    data: { userId: user.id, name: "Kraken", isSynced: false, assets: { create: [link(1)] } },
  });
  byHand = id;
});

const placesOf = (res: unknown) => (res as { data: KeptPlace[] }).data;
const put = (body: unknown) =>
  PUT(new NextRequest("https://nexus.test/", { method: "PUT", body: JSON.stringify(body) }));

it("remembers who has the keys of a wallet and of a portfolio kept by hand", async () => {
  expect(placesOf(await answer(GET())).map((p) => p.keeper)).toEqual([null, null]);
  await put({ id: user.walletId, keeper: "device" });
  const both = placesOf(await answer(put({ id: byHand, keeper: "exchange" })));
  expect(both.map((p) => [p.id, p.keeper, p.totalUsd])).toEqual([
    [user.walletId, "device", 30],
    [byHand, "exchange", 10],
  ]);
  const back = placesOf(await answer(put({ id: byHand, keeper: null })));
  expect(back.map((p) => p.keeper)).toEqual(["device", null]);
});

it("refuses what it doesn't know, and what is someone else's", async () => {
  expect((await put({ id: byHand, keeper: "my cousin" })).status).toBe(400);
  expect((await put({ id: 5, keeper: "app" })).status).toBe(400);
  expect((await put({ id: byHand })).status).toBe(400);
  session.user = { id: (await createUser(DEMO_ADDRESS)).id, isDemo: false };
  for (const id of [byHand, user.walletId]) {
    expect((await put({ id, keeper: "app" })).status).toBe(404);
  }
  expect(await prisma.portfolio.count({ where: { keeper: { not: null } } })).toBe(0);
  expect(await prisma.wallet.count({ where: { keeper: { not: null } } })).toBe(0);
});
