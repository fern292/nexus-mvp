import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as arrivals } from "@/app/api/arrivals/route";
import { syncWallet } from "@/lib/portfolio";

setUpTestWorld();

let walletId: string;
let since: string;

/** What an open page does twice a minute, with the waiting left out. */
async function look() {
  const { id } = session.user!;
  await prisma.user.update({ where: { id }, data: { arrivalsCheckedAt: null } });
  await allowSync(walletId);
  const url = `https://nexus.test/api/arrivals?since=${encodeURIComponent(since)}`;
  const answer = await (await arrivals(new NextRequest(url))).json();
  since ||= answer.since;
  return answer.data as Array<{ symbol: string; amount: string; valueUsd: number }>;
}

beforeEach(async () => {
  fake.state.wallets[WALLET] = { eth: tokens(2), tokens: { [LINK]: tokens(10) } };
  fake.state.prices = {
    native: { usd: 1000, change24h: 0 },
    [LINK]: { usd: 8, change24h: 0 },
    [UNI]: { usd: 4, change24h: 0 },
  };
  const user = await createUser();
  session.user = { id: user.id, isDemo: false };
  walletId = user.walletId;
  since = "";
  await syncWallet(walletId);
});

describe("coins arriving", () => {
  it("says nothing about what the first sync found", async () => {
    expect(await look()).toEqual([]);
    expect(await look()).toEqual([]);
  });

  it("announces what was added, of a token already there and of a new one", async () => {
    await look();
    fake.state.wallets[WALLET] = {
      eth: tokens(2.5),
      tokens: { [LINK]: tokens(10), [UNI]: tokens(3) },
    };
    const found = await look();
    expect(found).toHaveLength(2);
    expect(found).toContainEqual(
      expect.objectContaining({ symbol: "ETH", amount: "500000000000000000", valueUsd: 500 })
    );
    expect(found).toContainEqual(expect.objectContaining({ symbol: "UNI", valueUsd: 12 }));
    // Still the same two at the next look, by which the page knows them.
    expect(await look()).toEqual(found);
  });

  it("stays quiet when coins leave or prices rise", async () => {
    await look();
    fake.state.wallets[WALLET].eth = tokens(1);
    fake.state.prices.native.usd = 5000;
    expect(await look()).toEqual([]);
    const eth = await prisma.asset.findFirstOrThrow({ where: { walletId, contract: "native" } });
    expect(eth.balance).toBe(tokens(1).toString());
  });

  it("ignores dust, which scammers send to be seen", async () => {
    await look();
    fake.state.wallets[WALLET].eth += BigInt(1_000_000);
    expect(await look()).toEqual([]);
  });

  it("doesn't take a token for new when it only couldn't be read before", async () => {
    fake.state.wallets[WALLET].tokens[UNI] = tokens(3);
    fake.state.broken.add(UNI);
    await allowSync(walletId);
    await syncWallet(walletId);
    await look();
    fake.state.broken.clear();
    expect(await look()).toEqual([]);
    expect(await prisma.asset.count({ where: { walletId, contract: UNI } })).toBe(1);
  });

  it("counts coins once when a node lags behind for a moment", async () => {
    await look();
    const { wallets } = fake.state;
    wallets[WALLET].eth = tokens(3);
    expect(await look()).toHaveLength(1);
    wallets[WALLET].eth = tokens(2);
    await look();
    wallets[WALLET].eth = tokens(3);
    expect(await look()).toHaveLength(1);
  });

  it("asks Ethereum once for tabs that look at the same time", async () => {
    await look();
    fake.state.wallets[WALLET].eth = tokens(3);
    await allowSync(walletId);
    // Looked at a moment ago, so this one only reads what is stored.
    const url = `https://nexus.test/api/arrivals?since=${encodeURIComponent(since)}`;
    expect((await (await arrivals(new NextRequest(url))).json()).data).toEqual([]);
    expect(await look()).toHaveLength(1);
  });

  it("answers while Ethereum can't be reached", async () => {
    await look();
    fake.state.rpcDown = true;
    expect(await look()).toEqual([]);
  });

  it("leaves portfolios kept by hand alone", async () => {
    await prisma.portfolio.updateMany({ data: { isSynced: false } });
    await look();
    fake.state.wallets[WALLET].eth = tokens(9);
    expect(await look()).toEqual([]);
  });
});
