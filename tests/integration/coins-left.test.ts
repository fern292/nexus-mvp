import { beforeEach, expect, it } from "vitest";
import { syncWallet } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import {
  allowSync,
  createUser,
  fake,
  LINK,
  setUpTestWorld,
  tokens,
  UNI,
  WALLET,
} from "../support/setup";

setUpTestWorld();

const ADVICE = "If this wasn't you, open Help and read “If coins left without you”.";
let user: Awaited<ReturnType<typeof createUser>>;
const wallet = () => fake.state.wallets[WALLET];
const messages = async () =>
  (await prisma.notification.findMany({ orderBy: { createdAt: "asc" } })).map((n) => n.message);
async function sync() {
  await allowSync(user.walletId);
  await syncWallet(user.walletId);
}

beforeEach(async () => {
  fake.state.wallets[WALLET] = { eth: tokens(2), tokens: { [LINK]: tokens(10) } };
  fake.state.prices = {
    native: { usd: 1000, change24h: 0 },
    [LINK]: { usd: 8, change24h: 0 },
    [UNI]: { usd: 4, change24h: 0 },
  };
  user = await createUser();
  await prisma.alert.create({ data: { userId: user.id, type: "COINS_LEFT" } });
  await sync();
});

it("warns when coins leave, once, and not for a fee or a price", async () => {
  wallet().eth = tokens(1.9995);
  fake.state.prices[LINK] = { usd: 2, change24h: -75 };
  await sync();
  expect(await messages()).toEqual([]);

  delete wallet().tokens[LINK];
  await sync();
  await sync();
  expect(await messages()).toEqual([`Sent: 10 LINK. ${ADVICE}`]);
  expect((await prisma.notification.findFirst())!.title).toMatch(/^Coins left /);
  expect((await prisma.alert.findFirst())!.triggeredAt).not.toBeNull();
});

it("says what came in return", async () => {
  wallet().eth = tokens(1.5);
  wallet().tokens[UNI] = tokens(125);
  await sync();
  expect(await messages()).toEqual([`Sent: 0.5 ETH. Received: 125 UNI. ${ADVICE}`]);
});

it("doesn't take a network that didn't answer for coins that left", async () => {
  fake.state.rpcDown = true;
  await sync();
  fake.state.rpcDown = false;
  await sync();
  expect(await messages()).toEqual([]);
});

it("looks again when coins that just arrived seem gone", async () => {
  wallet().eth = tokens(3);
  await sync();
  wallet().eth = tokens(2);
  // The server that lagged behind has caught up by the second look.
  setTimeout(() => (wallet().eth = tokens(3)), 1_000);
  await sync();
  expect(await messages()).toEqual([]);

  await sync();
  wallet().eth = tokens(2);
  await sync();
  expect(await messages()).toEqual([`Sent: 1 ETH. ${ADVICE}`]);
});

it("stays quiet for whoever didn't ask", async () => {
  await prisma.alert.updateMany({ data: { isActive: false } });
  wallet().eth = tokens(1);
  await sync();
  expect(await messages()).toEqual([]);
});
