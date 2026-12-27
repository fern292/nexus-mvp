// Starts the fake network, then the built app pointed at it. Used by Playwright.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createFakeEthereum } from "../support/fake-ethereum.mjs";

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
fake.state.tokenInfo["0x9999999999999999999999999999999999999999"] = {
  symbol: "LINK",
  name: "ChainLink Token",
  decimals: 18,
};
fake.state.prices = {
  native: { usd: 1600, change24h: 2.5 },
  "0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c": { usd: 0.015, change24h: 5 },
  "0x514910771af9ca656af840dff83e8264ecf986ca": { usd: 8, change24h: -4 },
};
const upstream = await fake.listen();

// Lets a test send coins to a wallet: POST /<address> with an amount of ETH.
createServer(async (req, res) => {
  let amount = "";
  for await (const chunk of req) amount += chunk;
  const address = req.url.slice(1).toLowerCase();
  const wallet = (fake.state.wallets[address] ??= structuredClone(fake.state.everyoneElse));
  wallet.eth += units(Number(amount));
  res.end();
}).listen(3199, "127.0.0.1");

const port = process.env.PORT || "3100";
const app = spawn("npx", ["next", "start", "-p", port], {
  stdio: "inherit",
  env: {
    ...process.env,
    ETHEREUM_RPC_URL: upstream,
    PRICE_API_URL: upstream,
    MARKET_API_URL: upstream,
    TOKEN_LIST_URL: `${upstream}/token-list`,
    NEXTAUTH_URL: `http://localhost:${port}`,
    NEXTAUTH_SECRET: "only-for-tests-only-for-tests-only",
    CRON_SECRET: "test-cron",
  },
});
const stop = () => app.kill();
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
app.on("exit", (code) => process.exit(code ?? 0));
