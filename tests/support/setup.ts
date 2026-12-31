import { afterAll, beforeAll, beforeEach, vi } from "vitest";
import { createFakeEthereum } from "./fake-ethereum.mjs";
import { forgetMarket } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";

export const fake = createFakeEthereum();

/** Point the app at the fake network and an empty test database. Call once per test file. */
export function setUpTestWorld() {
  beforeAll(async () => {
    const url = process.env.TEST_DATABASE_URL;
    if (!url) throw new Error("Set TEST_DATABASE_URL to a database the tests may empty");
    process.env.DATABASE_URL = url;
    delete process.env.APP_DATABASE_URL;
    process.env.DATA_KEY = "only-for-tests-only-for-tests-only";
    process.env.NEXTAUTH_URL = "https://nexus.test";
    delete process.env.ALCHEMY_API_KEY;
    process.env.RESEND_API_KEY = "email-key";
    process.env.EMAIL_FROM = "Folioheron <hello@nexus.test>";
    process.env.NEWS_ADDRESS = "1 Test Street, Testville";
    delete process.env.ABLY_API_KEY;
    delete process.env.ALCHEMY_AUTH_TOKEN;
    delete process.env.ALCHEMY_WEBHOOK_SIGNING_KEY;
    const base = await fake.listen();
    process.env.ETHEREUM_RPC_URL = base;
    process.env.BASE_RPC_URL = `${base}/base`;
    process.env.ARBITRUM_RPC_URL = `${base}/arbitrum`;
    process.env.OPTIMISM_RPC_URL = `${base}/optimism`;
    process.env.POLYGON_RPC_URL = `${base}/polygon`;
    process.env.BSC_RPC_URL = `${base}/bsc`;
    process.env.AVAX_RPC_URL = `${base}/avax`;
    process.env.SOLANA_RPC_URL = `${base}/solana-strict,${base}/solana`;
    process.env.BITCOIN_API_URL = `${base}/bitcoin`;
    process.env.ALCHEMY_API_URL = base;
    process.env.PRICE_API_URL = base;
    process.env.INDEX_API_URL = base;
    process.env.STAKING_API_URL = base;
    process.env.FRED_API_KEY = "index-key";
    process.env.MARKET_API_URL = base;
    process.env.RATES_API_URL = base;
    process.env.SAFETY_API_URL = base;
    process.env.SALE_TEST_API_URL = base;
    process.env.LIVE_API_URL = base;
    process.env.ALCHEMY_DASHBOARD_URL = base;
    process.env.EMAIL_API_URL = base;
    process.env.TOKEN_LIST_URL = `${base}/token-list`;
  });
  beforeEach(async () => {
    await prisma.user.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.emailCode.deleteMany();
    await prisma.newsletter.deleteMany();
    await prisma.famousMove.deleteMany();
    await prisma.attempt.deleteMany();
    await prisma.marketData.deleteMany();
    await prisma.pageCount.deleteMany();
    await prisma.sourceCount.deleteMany();
    forgetMarket();
    await prisma.feedback.deleteMany();
    await prisma.problem.deleteMany();
    Object.assign(fake.state, {
      alchemyBusy: 0,
      wallets: {},
      elsewhere: {},
      bitcoin: {},
      solana: {},
      bitcoinPast: {},
      bitcoinAsked: [],
      solanaPast: [],
      solanaAsked: [],
      solanaPages: true,
      solanaEpoch: 1000,
      solanaStakes: {},
      solanaRewardsDown: false,
      transfersElsewhere: {},
      accounts: {},
      tokenInfo: {},
      names: {},
      prices: {},
      transfers: [],
      inputs: {},
      sent: {},
      bitcoinSent: {},
      aroundBlock: {},
      allowed: {},
      rpcDown: false,
      pricesDown: false,
      marketDown: false,
      safety: {},
      safetyDown: false,
      saleTests: {},
      saleTestDown: false,
      nfts: {},
      receipts: {},
      keepsJunk: false,
      safetyCalls: 0,
      totalsDown: false,
      ratesDown: false,
      dailyRatesAsked: [],
      ratesBusy: 0,
      marketCalls: 0,
      events: [],
      emails: [],
      emailDown: false,
    });
    fake.state.broken.clear();
    fake.state.collections.clear();
    fake.state.unreachable.clear();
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

/** An account whose one portfolio is synced with one wallet. */
export async function createUser(address = WALLET) {
  const { id } = await prisma.user.create({ data: { signInAddress: address } });
  const portfolio = await prisma.portfolio.create({
    data: {
      user: { connect: { id } },
      name: "My portfolio",
      isSynced: true,
      wallets: { create: { userId: id, address, isPrimary: true } },
    },
    include: { wallets: true },
  });
  return { id, walletId: portfolio.wallets[0].id, portfolioId: portfolio.id };
}

/** The wallet a test visitor opens the demo with. */
export const DEMO_ADDRESS = "0x5555555555555555555555555555555555555555";

/** Step past the 30-second limit between syncs. */
export const allowSync = (walletId: string) =>
  prisma.wallet.update({ where: { id: walletId }, data: { syncStartedAt: null } });
