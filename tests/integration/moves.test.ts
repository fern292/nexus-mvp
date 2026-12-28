import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { answer, request } from "../support/http";
import { createUser, fake, LINK, setUpTestWorld, tokens, WALLET } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { DELETE as remove } from "@/app/api/moves/[id]/route";
import { DELETE as removeAll, GET as list, POST as add } from "@/app/api/moves/route";
import { POST as importFile } from "@/app/api/purchases/import/route";
import { GET as readHistory } from "@/app/api/wallets/[id]/history/route";
import { readTaxReport } from "@/lib/purchases";

setUpTestWorld();

const LEDGER = "0x3333333333333333333333333333333333333333";
const MOVE = { contract: LINK, day: "2025-04-01", amount: "4", from: "Coinbase", to: "Ledger" };
const post = (moves: unknown, status = 201) =>
  answer(add(request("/api/moves", { moves })), status);

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
});
afterEach(() => {
  delete process.env.ALCHEMY_API_KEY;
});

it("uses a move that was written down in the tax report", async () => {
  const trade = { userId: user.id, contract: LINK, amount: 10 };
  await prisma.purchase.createMany({
    data: [
      { ...trade, boughtOn: new Date("2023-01-01"), paidUsd: 100, place: "Coinbase" },
      { ...trade, boughtOn: new Date("2025-03-01"), paidUsd: 500, place: "Ledger" },
      {
        ...trade,
        kind: "SELL",
        amount: 4,
        boughtOn: new Date("2025-06-01"),
        paidUsd: 400,
        place: "Ledger",
      },
    ],
  });
  expect((await readTaxReport(user.id, 2025)).lots).toMatchObject([
    { isLong: false, gainUsd: 200 },
  ]);
  await post([MOVE]);
  expect((await readTaxReport(user.id, 2025)).lots).toMatchObject([
    { isLong: true, gainUsd: 360, movedFrom: "Coinbase" },
  ]);
  const [move] = (await answer(list())).data;
  expect(move).toMatchObject({ day: "2025-04-01", amount: 4, coin: { symbol: "LINK" } });

  // Nobody else can see it or take it away.
  const other = await createUser(LEDGER);
  const params = { params: Promise.resolve({ id: move.id }) };
  session.user = { id: other.id, isDemo: false };
  expect((await answer(list())).data).toEqual([]);
  await answer(remove(request("/"), params), 404);
  session.user = { id: user.id, isDemo: false };
  await answer(remove(request("/"), params), 200);
  expect(await prisma.move.count()).toBe(0);
});

it("refuses what can't be a move, and changes nothing", async () => {
  for (const wrong of [
    { ...MOVE, to: " coinbase " },
    { ...MOVE, from: "" },
    { ...MOVE, amount: "0" },
    { ...MOVE, day: "2025-02-30" },
    { ...MOVE, contract: "javascript:alert(1)" },
    null,
  ]) {
    await post([MOVE, wrong], 400);
  }
  await post([], 400);
  await post("moves", 400);
  expect(await prisma.move.count()).toBe(0);
});

it("finds moves between own wallets, and keeps one once", async () => {
  process.env.ALCHEMY_API_KEY = "secret-key";
  const ledger = await prisma.wallet.create({
    data: { userId: user.id, address: LEDGER, label: "Ledger" },
  });
  await prisma.wallet.update({ where: { id: user.walletId }, data: { label: "MetaMask" } });
  fake.state.transfers = [
    {
      blockNum: "0x5",
      hash: "0x5",
      from: WALLET,
      to: LEDGER,
      category: "erc20",
      rawContract: { value: `0x${tokens(4).toString(16)}`, address: LINK, decimal: "0x12" },
      metadata: { blockTimestamp: "2025-04-01T10:00:00.000Z" },
    },
  ];
  const read = async (id: string) =>
    (await answer(readHistory(request("/"), { params: Promise.resolve({ id }) }), 200)).data;
  const out = await read(user.walletId);
  expect(out.moves).toMatchObject([
    { contract: LINK, day: "2025-04-01", amount: 4, from: "MetaMask", to: "Ledger" },
  ]);
  expect(out.received).toEqual([]);
  expect((await post(out.moves)).data.ids).toHaveLength(1);
  // The other wallet's history has the same one.
  const back = await read(ledger.id);
  expect(back.moves).toEqual(out.moves);
  expect((await post(back.moves)).data.ids).toHaveLength(0);
});

it("finds the coin of moves in a file, and takes back what an import wrote down", async () => {
  const moves = [
    { day: "2025-04-01", symbol: "LINK", amount: 4, isIn: false },
    { day: "2025-04-02", symbol: "NOSUCHCOIN", amount: 4, isIn: true },
    { day: "2025-04-31", symbol: "LINK", amount: 4, isIn: true },
  ];
  const send = (body: unknown, status = 200) =>
    answer(importFile(request("/api/purchases/import", body)), status);
  expect((await send({ trades: [], moves })).data).toMatchObject({
    moves: [{ contract: LINK, day: "2025-04-01", amount: 4, isIn: false }],
    unknownSymbols: ["NOSUCHCOIN"],
    unreadable: 1,
    coins: [],
  });
  // Nothing is written down before someone says where they went.
  expect(await prisma.move.count()).toBe(0);
  await send({ trades: [], moves: [] }, 400);

  const { ids } = (await post([MOVE, { ...MOVE, day: "2025-04-05" }])).data;
  const takeBack = () => answer(removeAll(request("/api/moves", { ids })), 200);
  session.user = { id: (await createUser(LEDGER)).id, isDemo: false };
  expect((await takeBack()).data.count).toBe(0);
  session.user = { id: user.id, isDemo: false };
  expect((await takeBack()).data.count).toBe(2);
});
