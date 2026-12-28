import { beforeEach, expect, it, vi } from "vitest";
import { runScheduledCheck } from "@/lib/cron";
import { takeSnapshot } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readValue } from "@/app/api/wallets/[id]/value/route";

setUpTestWorld();

const DAY = 24 * 60 * 60 * 1000;
const read = (id: string, range = "1D", status = 200) =>
  answer(readValue(request(`/?range=${range}`), { params: Promise.resolve({ id }) }), status);

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
});

it("writes down what each wallet is worth, once an hour, until it is removed", async () => {
  const other = await prisma.wallet.create({
    data: {
      userId: user.id,
      address: "0x3333333333333333333333333333333333333333",
      portfolios: { connect: { id: user.portfolioId } },
    },
  });
  const asset = { contract: "native", decimals: 18, balance: "1" };
  await prisma.asset.createMany({
    data: [
      { ...asset, walletId: user.walletId, valueUsd: 100 },
      { ...asset, walletId: user.walletId, contract: "x", valueUsd: 20 },
      { ...asset, walletId: other.id, valueUsd: 7 },
    ],
  });
  const values = async (id: string) =>
    (await read(id)).points.map((p: { totalUsd: number }) => p.totalUsd);
  await takeSnapshot(user.id);
  expect(await values(user.walletId)).toEqual([120]);
  expect(await values(other.id)).toEqual([7]);

  // Within the hour the last point is brought up to date, also when nothing is left.
  await prisma.asset.deleteMany({ where: { walletId: user.walletId } });
  await takeSnapshot(user.id);
  expect(await values(user.walletId)).toEqual([0]);
  await prisma.walletValue.updateMany({
    data: { createdAt: new Date(Date.now() - 2 * 3_600_000) },
  });
  await takeSnapshot(user.id);
  expect(await values(other.id)).toEqual([7, 7]);

  const stranger = await createUser("0x4444444444444444444444444444444444444444");
  session.user = { id: stranger.id, isDemo: false };
  await read(other.id, "1D", 404);
  await prisma.wallet.delete({ where: { id: other.id } });
  expect(await prisma.walletValue.count({ where: { walletId: other.id } })).toBe(0);
});

it("keeps one point a day once they are old, and every one before that", async () => {
  const { walletId } = user;
  const noon = Math.floor(Date.now() / DAY) * DAY - 40 * DAY + DAY / 2;
  const at = (time: number, totalUsd: number) => ({
    walletId,
    totalUsd,
    createdAt: new Date(time),
  });
  await prisma.walletValue.createMany({
    data: [
      at(noon - 3_600_000, 1),
      at(noon, 2),
      at(noon + DAY, 3),
      at(Date.now() - 5 * DAY, 4),
      at(Date.now() - 5 * DAY + 1000, 5),
    ],
  });
  await runScheduledCheck();
  const left = await prisma.walletValue.findMany({ orderBy: { createdAt: "asc" } });
  expect(left.map((v) => v.totalUsd).slice(0, 4)).toEqual([2, 3, 4, 5]);
  expect((await read(walletId, "1Y")).range).toBe("1Y");
});
