import { afterAll, beforeAll, beforeEach, vi } from "vitest";
import { createFakeEthereum } from "./fake-ethereum.mjs";
import { prisma } from "@/lib/prisma";

export const fake = createFakeEthereum();

/** Point the app at the fake network and an empty test database. Call once per test file. */
export function setUpTestWorld() {
  beforeAll(async () => {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) throw new Error("Set TEST_DATABASE_URL to a database the tests may empty");
    process.env.DATABASE_URL = url;
    process.env.NEXTAUTH_URL = "https://nexus.test";
    delete process.env.ALCHEMY_API_KEY;
    const base = await fake.listen();
    process.env.ETHEREUM_RPC_URL = base;
    process.env.PRICE_API_URL = base;
  });
  beforeEach(async () => {
    await prisma.user.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.attempt.deleteMany();
    Object.assign(fake.state, {
      wallets: {},
      accounts: {},
      prices: {},
      rpcDown: false,
      pricesDown: false,
    });
    fake.state.broken.clear();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterAll(async () => {
    await prisma.$disconnect();
    await fake.close();
  });
}

export const WALLET = "0x1111111111111111111111111111111111111111";
export const LINK = "0x514910771af9ca656af840dff83e8264ecf986ca";
export const UNI = "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984";
export const tokens = (n: number) => BigInt(Math.round(n * 1e6)) * BigInt(10) ** BigInt(12);

/** An account with one wallet, as signing in creates it. */
export async function createUser(address = WALLET) {
  const user = await prisma.user.create({
    data: { signInAddress: address, wallets: { create: { address, isPrimary: true } } },
    include: { wallets: true },
  });
  return { id: user.id, walletId: user.wallets[0].id };
}

/** Step past the 30-second limit between syncs. */
export const allowSync = (walletId: string) =>
  prisma.wallet.update({ where: { id: walletId }, data: { syncStartedAt: null } });
