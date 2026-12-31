// Starts the fake network, then the built app pointed at it. Used by Playwright.
import { spawn } from "node:child_process";
import { createHmac } from "node:crypto";
import { createServer } from "node:http";
import { privateKeyToAccount } from "viem/accounts";
import pg from "pg";
import { createFakeEthereum } from "../support/fake-ethereum.mjs";

import { OWNER_KEY } from "./owner.mjs";

const units = (n) => BigInt(Math.round(n * 1e6)) * 10n ** 12n;
const fake = createFakeEthereum();
fake.state.everyoneElse = {
  eth: units(1.25),
  tokens: {
    "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c": units(12000),
    "0x514910771af9ca656af840dff83e8264ecf986ca": units(40),
  },
};
fake.state.wallets["0x4444444444444444444444444444444444444444"] = { eth: units(2), tokens: {} };
const TWO_NETWORKS = "0x6666666666666666666666666666666666666666";
fake.state.bitcoin["bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4"] = 25_000_000;
// Tether's, on the page with famous wallets.
fake.state.bitcoin["bc1qjasf9z3h7w3jspkhtgatgpyvvzgpa2wwd2lr0eh5tx44reyn2k7sfc27a4"] = 50_000 * 1e8;
fake.state.wallets[TWO_NETWORKS] = { eth: units(1), tokens: {} };
fake.state.elsewhere.base = {
  [TWO_NETWORKS]: {
    eth: units(3),
    tokens: {
      "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913": 2500n * 10n ** 6n,
      // Lent out on Aave, and borrowed there.
      "0x4e65fe4dba92790696d040ac24aa414708f5c0ab": 1000n * 10n ** 6n,
      "0x24e6e0795b3c7c71d965fcc4f371803d1c1dca1e": units(0.25),
    },
  },
};
fake.state.tokenInfo["0x9999999999999999999999999999999999999999"] = {
  symbol: "LINK",
  name: "ChainLink Token",
  decimals: 18,
};
// One of Binance's: a long name next to a long amount has to fit on a phone.
const ENS = "0xc18360217d8f7ab5e7c516566761ea12ce7f9d72";
fake.state.wallets["0xbe0eb53f46cd790cd13851d5eff43d12404d33e8"] = {
  eth: units(2_000_000),
  tokens: { [ENS]: units(100_000_000) },
};
fake.state.prices = {
  [ENS]: { usd: 123.45, change24h: 1 },
  native: { usd: 1600, change24h: 2.5, days: 400 },
  "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c": { usd: 0.015, change24h: 5 },
  "0x514910771af9ca656af840dff83e8264ecf986ca": { usd: 8, change24h: -4 },
  "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48": { usd: 1, change24h: 0.01 },
  "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984": { usd: 4, change24h: 1.2 },
  "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599": { usd: 50000, change24h: 0.9 },
  "0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9": { usd: 95, change24h: -12.6 },
  "0x3845badade8e6dff049820680d1f14bd3903a5d0": { usd: 0.03, change24h: -1.7 },
  "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2": { usd: 1600, change24h: 2.5 },
  "coingecko:bitcoin": { usd: 50100, change24h: 0.8 },
  "coingecko:solana": { usd: 60, change24h: 3.6 },
  // The only one that doesn't move like the others, which would make it a copy of them.
  "coingecko:kaspa": {
    usd: 0.0243,
    change24h: 9.4,
    daily: (ago) => 0.0243 * (ago > 400 ? 0.5 : 1 - ago / 800 + Math.sin(ago) / 20),
  },
};
fake.state.safety = {
  "0x514910771af9ca656af840dff83e8264ecf986ca": { is_open_source: "1", trust_list: "1" },
  "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c": {
    is_open_source: "0",
    is_honeypot: "1",
    sell_tax: "1",
  },
};
// The pizzas, and a permission to take coins.
fake.state.bitcoinSent["a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d"] = {
  txid: "a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d",
  fee: 99_000_000,
  status: { confirmed: true, block_time: 1274552191 },
  vin: [
    {
      prevout: {
        scriptpubkey_address: "1XPTgDRhN8RFnzniWCddobD9iKZatrvH4",
        value: 1_000_099_000_000,
      },
    },
  ],
  vout: [{ scriptpubkey_address: "17SkEw2md5avVNyYgj6RiXuQKNwkXaxFyQ", value: 1_000_000_000_000 }],
};
const APPROVAL = `0x${"ab".repeat(32)}`;
fake.state.sent[APPROVAL] = {
  from: TWO_NETWORKS,
  to: "0x514910771af9ca656af840dff83e8264ecf986ca",
  value: "0x0",
  input: `0x095ea7b3${"0".repeat(24)}${"9".repeat(40)}${"f".repeat(64)}`,
};
fake.state.receipts[APPROVAL] = {
  from: TWO_NETWORKS,
  status: "0x1",
  blockNumber: "0x64",
  logs: [],
  gasUsed: "0xb71b",
  effectiveGasPrice: "0x3b9aca00",
};
const upstream = await fake.listen();

// What famous wallets moved before the tests began.
const database = new pg.Client({ connectionString: process.env.DATABASE_URL });
await database.connect();
await database.query(`
  INSERT INTO "FamousMove" ("id", "famousId", "contract", "amount", "valueUsd", "createdAt") VALUES
    ('test-1', 'tether', 'coingecko:bitcoin', 200, 10020000, now() at time zone 'utc' - interval '50 minutes'),
    ('test-2', 'binance', 'native', -1500, -2400000, now() at time zone 'utc' - interval '3 hours'),
    ('test-3', 'binance', '${ENS}', -2500000.25, -308625030.86, now() at time zone 'utc' - interval '2 days')
  ON CONFLICT ("id") DO NOTHING`);
await database.end();

const port = process.env.PORT || "3100";
fake.state.webhookUrl = `http://localhost:${port}/api/webhooks/alchemy`;

// Lets a test send coins to a wallet: POST /<address> with an amount of ETH. If Folioheron asked to be
// told about that wallet, it is.
createServer(async (req, res) => {
  // GET /emails/<address>: the last email that was sent there.
  if (req.method === "GET") {
    const to = decodeURIComponent(req.url.split("/")[2] ?? "");
    return res.end(JSON.stringify(fake.state.emails.findLast((e) => e.to[0] === to) ?? null));
  }
  let amount = "";
  for await (const chunk of req) amount += chunk;
  const address = req.url.slice(1).toLowerCase();
  const wallet = (fake.state.wallets[address] ??= structuredClone(fake.state.everyoneElse));
  wallet.eth += units(Number(amount));
  if (fake.state.watched.has(address)) {
    const body = JSON.stringify({
      id: `whevt_${Date.now()}`,
      type: "ADDRESS_ACTIVITY",
      event: { network: "ETH_MAINNET", activity: [{ fromAddress: "0x0", toAddress: address }] },
    });
    const signature = createHmac("sha256", "sign-key").update(body).digest("hex");
    const headers = { "X-Alchemy-Signature": signature };
    await fetch(fake.state.webhookUrl, { method: "POST", body, headers });
  }
  res.end();
}).listen(Number(process.env.GIFT_PORT || 3199), "127.0.0.1");

const app = spawn("npx", ["next", "start", "-p", port], {
  stdio: "inherit",
  env: {
    ...process.env,
    ETHEREUM_RPC_URL: upstream,
    BASE_RPC_URL: `${upstream}/base`,
    ARBITRUM_RPC_URL: `${upstream}/arbitrum`,
    OPTIMISM_RPC_URL: `${upstream}/optimism`,
    POLYGON_RPC_URL: `${upstream}/polygon`,
    BSC_RPC_URL: `${upstream}/bsc`,
    AVAX_RPC_URL: `${upstream}/avax`,
    SOLANA_RPC_URL: `${upstream}/solana`,
    BITCOIN_API_URL: `${upstream}/bitcoin`,
    PRICE_API_URL: upstream,
    STAKING_API_URL: upstream,
    MARKET_API_URL: upstream,
    RATES_API_URL: upstream,
    SAFETY_API_URL: upstream,
    SALE_TEST_API_URL: upstream,
    INDEX_API_URL: upstream,
    LIVE_API_URL: upstream,
    EMAIL_API_URL: upstream,
    RESEND_API_KEY: "email-key",
    NEWS_ADDRESS: "1 Test Street, Testville",
    EMAIL_FROM: "Folioheron <hello@nexus.test>",
    ALCHEMY_DASHBOARD_URL: upstream,
    ALCHEMY_AUTH_TOKEN: "dashboard-token",
    ALCHEMY_WEBHOOK_SIGNING_KEY: "sign-key",
    ABLY_API_KEY: "app.key:secret",
    FRED_API_KEY: "index-key",
    TOKEN_LIST_URL: `${upstream}/token-list`,
    NEXTAUTH_URL: `http://localhost:${port}`,
    NEXTAUTH_SECRET: "only-for-tests-only-for-tests-only",
    DATA_KEY: "only-for-tests-only-for-tests-only",
    CRON_SECRET: "test-cron",
    OWNER_ADDRESS: privateKeyToAccount(OWNER_KEY).address,
  },
});
const stop = () => app.kill();
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
app.on("exit", (code) => process.exit(code ?? 0));
