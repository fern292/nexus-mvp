// A stand-in for Ethereum and the price service, so tests run the app's real code over HTTP
// without the internet. Speaks just enough JSON-RPC for viem: eth_getBalance and Multicall3.
import { createServer } from "node:http";
import {
  decodeFunctionData,
  encodeFunctionResult,
  erc1271Abi,
  erc20Abi,
  multicall3Abi,
  numberToHex,
  parseAbi,
  toFunctionSelector,
} from "viem";

const GET_ETH_BALANCE = toFunctionSelector("getEthBalance(address)");

const PERMISSIONS = parseAbi([
  "function supportsInterface(bytes4 id) view returns (bool)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
]);
const TOKEN_ABI = [...erc20Abi, ...PERMISSIONS];
const NAMES = parseAbi([
  "function reverseWithGateways(bytes reverseName, uint256 coinType, string[] gateways) view returns (string resolvedName, address resolver, address reverseResolver)",
]);
const READ_NAME = toFunctionSelector(NAMES[0]);
/** What Base and Optimism ask for writing on Ethereum. */
const FEE_ORACLE = "0x420000000000000000000000000000000000000f";
const NOBODY = "0x0000000000000000000000000000000000000000";

// Shaped like https://tokens.uniswap.org.
const TOKEN_LIST = [
  {
    chainId: 1,
    address: "0x69af81e73A73B40adF4f3d4223Cd9b1ECE623074",
    symbol: "MASK",
    name: "Mask Network",
    decimals: 18,
  },
  {
    chainId: 137,
    address: "0x2B9E7ccDF0F4e5B24757c1E1a80e311E34Cb10c7",
    symbol: "MASK",
    name: "Mask Network",
    decimals: 18,
  },
];

// Shaped like CoinGecko. The first ones are real, and the rest only fill the list.
const MASK = "0x69af81e73a73b40adf4f3d4223cd9b1ece623074";
const coin = (id, symbol, name, price, cap, moves, platforms = {}) => ({
  id,
  symbol,
  name,
  platforms,
  quote: {
    current_price: price,
    market_cap: cap,
    total_volume: cap / 20,
    circulating_supply: cap / price,
    price_change_percentage_1h_in_currency: moves[0],
    price_change_percentage_24h_in_currency: moves[1],
    price_change_percentage_7d_in_currency: moves[2],
  },
});
const LARGEST = [
  coin("bitcoin", "btc", "Bitcoin", 49300, 992e9, [0.1, -1.1, 4.5]),
  coin("ethereum", "eth", "Ethereum", 1600, 193e9, [-0.2, 2.5, 6.1]),
  coin("kaspa", "kas", "Kaspa", 0.0243, 660e6, [null, 9.4, -8.2]),
  coin("chainlink", "link", "Chainlink", 8, 5.6e9, [0.4, -4, 1.3], {
    ethereum: "0x514910771af9ca656af840dff83e8264ecf986ca",
  }),
  ...Array.from({ length: 996 }, (_, i) =>
    coin(`filler-${i + 1}`, `f${i + 1}`, `Filler ${i + 1}`, 1 + i / 100, 5e8 - i * 1e5, [0, 1, 2])
  ),
].sort((a, b) => b.quote.market_cap - a.quote.market_cap);
const SMALL = [
  // As large as the largest, but the service leaves wrapped coins out of its list.
  coin("wrapped-bitcoin", "wbtc", "Wrapped Bitcoin", 49300, 6e9, [0, 1, 2], {
    ethereum: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
  }),
  coin("mask-network", "mask", "Mask Network", 2, 1e6, [1, 2, 3], { ethereum: MASK }),
  coin("usd-coin", "usdc", "USDC", 1, 3e6, [0, 0, 0], {
    ethereum: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
    solana: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  }),
  coin("bonk", "bonk", "Bonk", 0.00001, 2e6, [1, 2, 3], {
    solana: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
  }),
];

const CATEGORY = {
  "layer-1": ["bitcoin", "ethereum", "kaspa"],
  "meme-token": ["bonk"],
  // At $1, $1.01 and $1.03, and one that isn't among the largest.
  stablecoins: ["filler-1", "filler-2", "filler-4", "usd-coin"],
  "usd-stablecoin": ["filler-1", "filler-2", "filler-4", "usd-coin"],
};

function market(url) {
  const quote = ({ id, symbol, name, quote }) => ({
    id,
    symbol,
    name,
    image: `https://coin-images.coingecko.com/coins/images/1/large/${id}.png`,
    market_cap_rank: LARGEST.findIndex((c) => c.id === id) + 1 || null,
    // Half of their record, but for one that is past it since it was written down.
    ath: quote.current_price * (id === "kaspa" ? 0.9 : 2),
    ath_date: "2025-10-06T18:57:42.558Z",
    // Half of the first filler is locked, and there will be 21 million bitcoins.
    total_supply: quote.circulating_supply * (id === "filler-1" ? 2 : 1),
    max_supply: { bitcoin: 21e6, chainlink: 1e9 }[id] ?? null,
    ...quote,
    ...(url.searchParams.get("sparkline") === "true" && {
      sparkline_in_7d: {
        // Rising evenly to today's price. One coin is too new to have a week.
        price: Array.from(
          { length: id === "filler-2" ? 50 : 168 },
          (_, i) => quote.current_price * (0.9 + i / 1670)
        ),
      },
    }),
  });
  const all = [...LARGEST, ...SMALL];
  if (url.pathname === "/global") {
    return {
      data: {
        total_market_cap: { usd: 1.8e12 },
        total_volume: { usd: 4e10 },
        market_cap_percentage: { btc: 55.5, eth: 10.8 },
        market_cap_change_percentage_24h_usd: -1.9,
        volume_change_percentage_24h_usd: 3.2,
        fear_and_greed_index: { value: 18 },
      },
    };
  }
  if (url.pathname === "/coins/list") {
    return all.map(({ id, symbol, name, platforms }) => ({ id, symbol, name, platforms }));
  }
  const one = all.find((c) => url.pathname === `/coins/${c.id}`);
  if (one) {
    return {
      id: one.id,
      description: {
        en: `${one.name} is <a href="https://evil.example">money</a> &amp; more.\r\n\r\nA second paragraph.`,
      },
      categories: ["Layer 1 (L1)", null],
      platforms: one.platforms,
      links: {
        homepage: ["https://coin.example/", ""],
        whitepaper: "javascript:alert(1)",
        blockchain_site: ["", "https://explorer.example/"],
        twitter_screen_name: "coin",
        repos_url: { github: [] },
      },
      market_data: {
        ath: { usd: one.quote.current_price * 2 },
        ath_date: { usd: "2025-10-06T18:57:42.558Z" },
        atl: { usd: one.quote.current_price / 100 },
        atl_date: { usd: "2015-07-06T00:00:00.000Z" },
        fully_diluted_valuation: { usd: one.quote.market_cap * 1.1 },
        max_supply: null,
        max_supply_infinite: true,
      },
    };
  }
  const ids = url.searchParams.get("ids")?.split(",");
  if (ids) return all.filter((c) => ids.includes(c.id)).map(quote);
  const category = url.searchParams.get("category");
  if (category) return CATEGORY[category]?.map((id) => quote(all.find((c) => c.id === id))) ?? [];
  const size = Number(url.searchParams.get("per_page"));
  const start = (Number(url.searchParams.get("page")) - 1) * size;
  return LARGEST.slice(start, start + size).map(quote);
}

export function createFakeEthereum() {
  const state = {
    /** @type {Record<string, { eth: bigint, tokens: Record<string, bigint> }>} by address */
    wallets: {},
    /** What addresses hold on the other networks, shaped the same. */
    elsewhere: /** @type {Record<string, any>} */ ({}),
    /** @type {Record<string, number>} what Bitcoin addresses hold, in satoshis */
    bitcoin: {},
    /** @type {Record<string, { sol?: number, staked?: number[], tokens?: Array<[string, string, number]> }>} in lamports; mint, amount, decimals */
    solana: {},
    /** @type {Record<string, Array<{ txid: string }>>} by address, the latest first */
    bitcoinPast: {},
    /** @type {string[]} */
    bitcoinAsked: [],
    /** @type {Array<{ signature: string, accounts: string[], blockTime: number, meta: { err: unknown }, transaction: object }>} transactions as Solana writes them, the latest first */
    solanaPast: [],
    // The epoch it is now, and what each staked account got in the ones before.
    solanaEpoch: 1000,
    /** @type {Record<string, { from: number, until?: number, start: number, each: number, added?: Array<[number, number]> }>} */
    solanaStakes: {},
    /** @type {string[]} the service and the method of every question */
    solanaAsked: [],
    /** Whether whole pages of transactions can be asked for, as at Alchemy. */
    solanaPages: true,
    solanaRewardsDown: false,
    /** Networks other than Ethereum that don't answer. */
    // How many more questions are too much at once for Alchemy.
    alchemyBusy: 0,
    unreachable: /** @type {Set<string>} */ (new Set()),
    /** @type {{ eth: bigint, tokens: Record<string, bigint> } | null} what every other address holds */
    everyoneElse: null,
    /** @type {Record<string, { usd: number, change24h: number, symbol?: string, confidence?: number, days?: number, past?: number, daily?: (ago: number) => number | undefined }>} by contract; days of price history */
    prices: {},
    /**
     * Accounts with code, by lower-case address. `accepts` is the contract's own signature check;
     * without it the contract doesn't have one.
     * @type {Record<string, { code: string, accepts?: (hash: string, signature: string) => boolean }>}
     */
    accounts: {},
    /**
     * What other token contracts say about themselves, by lower-case address.
     * @type {Record<string, { symbol: string, name: string, decimals: number }>}
     */
    tokenInfo: {},
    /** @type {Record<string, string>} the ENS name of an address */
    names: {},
    /** What moved, the way Alchemy lists it, the latest first. */
    transfers: /** @type {any[]} */ ([]),
    /** @type {Record<string, string>} what each transaction asked a contract to do, by hash */
    inputs: {},
    /** @type {Record<string, object>} whole transactions, by hash */
    sent: {},
    /** @type {Record<string, object>} Bitcoin's, by their number */
    bitcoinSent: {},
    /** @type {Record<string, string[]>} what an address had before and after block 100, and how often it had sent */
    aroundBlock: {},
    /** @type {Record<string, bigint>} by "coin owner spender", or "network:coin owner spender" */
    allowed: {},
    /** @type {Set<string>} contracts of collections, such as pictures */
    collections: new Set(),
    ratesDown: false,
    /** What was asked about past exchange rates. */
    dailyRatesAsked: [],
    /** How many questions about them to turn away first. */
    ratesBusy: 0,
    transfersElsewhere: /** @type {Record<string, any[]>} */ ({}),
    rpcDown: false,
    pricesDown: false,
    marketDown: false,
    // What the safety service says about a contract, by address.
    safety: /** @type {Record<string, object>} */ ({}),
    safetyDown: false,
    // What a second test found out about selling a coin, by address.
    saleTests: /** @type {Record<string, object>} */ ({}),
    saleTestDown: false,
    /** @type {Record<string, object>} What a transaction cost, by its hash. */
    receipts: {},
    /** @type {Record<string, any[]>} By network. */
    nfts: {},
    // Not every plan may leave junk out.
    keepsJunk: false,
    safetyCalls: 0,
    totalsDown: false,
    /** How often the market was asked for anything. */
    marketCalls: 0,
    /** The addresses Alchemy tells about, and where to. */
    watched: /** @type {Set<string>} */ (new Set()),
    webhookUrl: "https://nexus.test/api/webhooks/alchemy",
    /** The webhooks Folioheron made itself, by network. */
    madeWebhooks: /** @type {Record<string, { url: string, watched: Set<string> }>} */ ({}),
    /** Networks for which Alchemy refuses to make a webhook. */
    refusedWebhooks: /** @type {string[]} */ ([]),
    /** @type {Array<{ channel: string, name: string, data: string }>} */
    events: [],
    /** What was handed to the email service. */
    emails: [],
    emailDown: false,
    /** Whether Alchemy lists every token a wallet has, or refuses to. */
    listsTokens: false,
    /** Contracts whose balanceOf reverts. */
    broken: /** @type {Set<string>} */ (new Set()),
  };

  const walletOf = (owner, network) =>
    network
      ? state.elsewhere[network]?.[owner.toLowerCase()]
      : (state.wallets[owner.toLowerCase()] ?? state.everyoneElse);
  const balanceOf = (contract, owner, network) =>
    walletOf(owner, network)?.tokens?.[contract.toLowerCase()] ?? 0n;

  function call({ to, data }, network) {
    const account = state.accounts[to.toLowerCase()];
    if (account) {
      if (!account.accepts) return "0x";
      const { args } = decodeFunctionData({ abi: erc1271Abi, data });
      return encodeFunctionResult({
        abi: erc1271Abi,
        functionName: "isValidSignature",
        result: account.accepts(...args) ? "0x1626ba7e" : "0xffffffff",
      });
    }
    if (data.startsWith(READ_NAME)) {
      const { args } = decodeFunctionData({ abi: NAMES, data });
      const result = [state.names[args[0].toLowerCase()] ?? "", NOBODY, NOBODY];
      return encodeFunctionResult({ abi: NAMES, functionName: "reverseWithGateways", result });
    }
    const { args } = decodeFunctionData({ abi: multicall3Abi, data });
    const results = args[0].map(({ target, callData }) => {
      if (state.broken.has(target.toLowerCase())) return { success: false, returnData: "0x" };
      if (callData.startsWith(GET_ETH_BALANCE)) {
        const owner = `0x${callData.slice(-40)}`;
        return {
          success: true,
          returnData: numberToHex(walletOf(owner, network)?.eth ?? 0n, { size: 32 }),
        };
      }
      const { functionName, args: inner } = decodeFunctionData({ abi: TOKEN_ABI, data: callData });
      const contract = target.toLowerCase();
      const says = (result) => ({
        success: true,
        returnData: encodeFunctionResult({ abi: TOKEN_ABI, functionName, result }),
      });
      if (functionName === "supportsInterface") {
        return state.collections.has(contract)
          ? says(inner[0] === "0x80ac58cd")
          : { success: false, returnData: "0x" };
      }
      if (functionName === "allowance" || functionName === "isApprovedForAll") {
        const key = `${network ? `${network}:` : ""}${contract} ${inner.join(" ").toLowerCase()}`;
        const amount = state.allowed[key] ?? 0n;
        return says(functionName === "allowance" ? amount : amount > 0n);
      }
      if (functionName !== "balanceOf") {
        const info = { totalSupply: 1n, ...state.tokenInfo[target.toLowerCase()] };
        if (info.symbol === undefined) return { success: false, returnData: "0x" };
        const result = info[functionName];
        if (result === undefined) return { success: false, returnData: "0x" };
        return {
          success: true,
          returnData: encodeFunctionResult({ abi: erc20Abi, functionName, result }),
        };
      }
      return {
        success: true,
        returnData: encodeFunctionResult({
          abi: erc20Abi,
          functionName: "balanceOf",
          result: balanceOf(target, inner[0], network),
        }),
      };
    });
    return encodeFunctionResult({
      abi: multicall3Abi,
      functionName: "aggregate3",
      result: results,
    });
  }

  function rpc({ id, method, params }, network) {
    const reply = (result) => ({ jsonrpc: "2.0", id, result });
    if (method === "eth_chainId") return reply("0x1");
    if (method === "eth_blockNumber") return reply("0x1");
    const around = state.aroundBlock[params?.[0]];
    if (method === "eth_getBalance" && around) return reply(around[params[1] === "0x64" ? 1 : 0]);
    if (method === "eth_getTransactionCount") return reply(around[params[1] === "0x64" ? 3 : 2]);
    if (method === "eth_getBlockByNumber") return reply({ timestamp: "0x6955b900" });
    if (method === "eth_getBalance") {
      return reply(numberToHex(walletOf(params[0], network)?.eth ?? 0n));
    }
    if (method === "eth_getCode") {
      const address = params[0].toLowerCase();
      return reply(state.accounts[address]?.code ?? (state.tokenInfo[address] ? "0x60" : "0x"));
    }
    if (method === "eth_feeHistory") {
      // One gwei on Ethereum with the tip in the middle, and a hundredth of that elsewhere.
      const gwei = (n) => numberToHex(BigInt(Math.round(n * (network ? 1e7 : 1e9))));
      return reply({
        oldestBlock: "0x1",
        baseFeePerGas: [gwei(5), gwei(0.9)],
        gasUsedRatio: [0.5],
        reward: [[gwei(0.1)], [gwei(0.05)], [gwei(9)]],
      });
    }
    if (method === "eth_estimateGas")
      return reply(numberToHex(network === "arbitrum" ? 22000 : 21000));
    if (params?.[0]?.to?.toLowerCase() === FEE_ORACLE)
      return reply(numberToHex(10n ** 9n, { size: 32 }));
    if (method === "eth_call") return reply(call(params[0], network));
    if (method === "eth_getTransactionReceipt") return reply(state.receipts[params[0]] ?? null);
    if (method === "eth_getTransactionByHash") {
      if (state.sent[params[0]]) return reply(state.sent[params[0]]);
      return reply(state.inputs[params[0]] ? { input: state.inputs[params[0]] } : null);
    }
    if (method === "alchemy_getTokenBalances" && state.listsTokens) {
      const held = Object.entries(walletOf(params[0], network)?.tokens ?? {});
      const tokenBalances = held.map(([contractAddress, n]) => ({
        contractAddress,
        tokenBalance: numberToHex(n, { size: 32 }),
      }));
      return reply({ tokenBalances });
    }
    if (method === "alchemy_getAssetTransfers") {
      const [{ fromAddress, toAddress, maxCount, pageKey, excludeZeroValue }] = params;
      const all = network ? (state.transfersElsewhere[network] ?? []) : state.transfers;
      const own = all.filter(
        (t) =>
          (fromAddress ? t.from === fromAddress : t.to === toAddress) &&
          (!excludeZeroValue || Number(t.rawContract.value) !== 0)
      );
      const start = Number(pageKey ?? 0);
      const end = start + Number(maxCount);
      const next = end < own.length ? { pageKey: String(end) } : {};
      return reply({ transfers: own.slice(start, end), ...next });
    }
    return { jsonrpc: "2.0", id, error: { code: -32601, message: `No ${method} here` } };
  }

  /** The pages that listen for changes, by account. */
  const listeners = new Map();

  const server = createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.url === "/emails" || req.url === "/emails/batch") {
      let text = "";
      for await (const chunk of req) text += chunk;
      if (state.emailDown) return send(500, {});
      const key = req.headers.authorization;
      state.emails.push(...[JSON.parse(text)].flat().map((email) => ({ ...email, key })));
      return send(200, { id: "email" });
    }
    const channel = req.url.match(/^\/channels\/([^/]+)\/messages\?clientType=server$/);
    if (channel) {
      let text = "";
      for await (const chunk of req) text += chunk;
      const event = { channel: decodeURIComponent(channel[1]), ...JSON.parse(text) };
      const key = Buffer.from(req.headers.authorization.replace("Basic ", ""), "base64").toString();
      if (key !== "app.key:secret") return send(401, {});
      state.events.push(event);
      listeners.get(event.channel)?.forEach((l) => l.write(`data: ${JSON.stringify(event)}\n\n`));
      return send(201, {});
    }
    if (/^\/api\/(team-webhooks|(create|update)-webhook|webhook-addresses)/.test(req.url)) {
      if (req.headers["x-alchemy-token"] !== "dashboard-token") return send(401, {});
      const listOf = (id) => (id === "wh_1" ? state.watched : state.madeWebhooks[id].watched);
      const made = (network) => ({
        id: network,
        network,
        webhook_url: state.madeWebhooks[network].url,
        signing_key: `key-of-${network}`,
      });
      let text = "";
      for await (const chunk of req) text += chunk;
      if (req.method === "POST") {
        const { network, webhook_url: url, addresses } = JSON.parse(text);
        if (addresses.length === 0 || state.refusedWebhooks.includes(network)) return send(400, {});
        state.madeWebhooks[network] = { url, watched: new Set(addresses) };
        return send(200, { data: made(network) });
      }
      if (req.method === "PATCH") {
        const change = JSON.parse(text);
        change.addresses_to_add.forEach((a) => listOf(change.webhook_id).add(a));
        change.addresses_to_remove.forEach((a) => listOf(change.webhook_id).delete(a));
        return send(200, {});
      }
      if (req.url === "/api/team-webhooks") {
        const first = { id: "wh_1", network: "ETH_MAINNET", webhook_url: state.webhookUrl };
        return send(200, { data: [first, ...Object.keys(state.madeWebhooks).map(made)] });
      }
      const id = new URL(req.url, "http://localhost").searchParams.get("webhook_id");
      return send(200, { data: [...listOf(id)], pagination: { cursors: {} } });
    }
    if (req.url.startsWith("/sse?")) {
      const params = new URL(req.url, "http://localhost").searchParams;
      const name = params.get("channels");
      const claims = JSON.parse(Buffer.from(params.get("accessToken").split(".")[1], "base64url"));
      const allowed =
        JSON.parse(claims["x-ably-capability"])[name]?.includes("subscribe") &&
        claims["x-ably-clientId"];
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Access-Control-Allow-Origin": req.headers.origin ?? "*",
      });
      if (!allowed) return res.end('event: error\ndata: {"code":40160}\n\n');
      res.write(":keepalive\n\n");
      const here = listeners.get(name) ?? new Set();
      listeners.set(name, here.add(res));
      return req.on("close", () => here.delete(res));
    }
    if (req.url === "/bitcoin/v1/fees/recommended") {
      if (state.unreachable.has("bitcoin")) return send(503, {});
      return send(200, { fastestFee: 6, halfHourFee: 4, hourFee: 2 });
    }
    if (req.url === "/bitcoin/blocks") {
      if (state.unreachable.has("bitcoin")) return send(503, {});
      return send(200, [
        {
          height: 982350,
          timestamp: Math.floor(Date.now() / 1000) - 300,
          difficulty: 126670117964737.3,
        },
      ]);
    }
    if (req.url.startsWith("/bitcoin/tx/")) {
      if (state.unreachable.has("bitcoin")) return send(503, {});
      const found = state.bitcoinSent[req.url.split("/")[3]];
      return found ? send(200, found) : send(404, "Transaction not found");
    }
    if (req.url.startsWith("/bitcoin/address/")) {
      if (state.unreachable.has("bitcoin")) return send(503, {});
      const [, , , address, isPast, , after] = req.url.split("/");
      state.bitcoinAsked.push(req.url);
      if (isPast) {
        const all = state.bitcoinPast[address] ?? [];
        const start = after ? all.findIndex((t) => t.txid === after) + 1 : 0;
        return send(200, all.slice(start, start + 25));
      }
      // Some of what ever came in was spent again.
      const held = state.bitcoin[address] ?? 0;
      return send(200, {
        chain_stats: {
          funded_txo_sum: held + 700,
          spent_txo_sum: 700,
          tx_count: address in state.bitcoin ? 2 : 0,
        },
      });
    }
    if (req.url === "/solana" || req.url === "/solana-strict") {
      if (state.unreachable.has("solana")) return send(429, {});
      let text = "";
      for await (const chunk of req) text += chunk;
      const { id, method, params } = JSON.parse(text);
      const [first, second] = params;
      state.solanaAsked.push(`${req.url} ${method}`);
      const reply = (result) => send(200, { jsonrpc: "2.0", id, result });
      if (method === "getBalance") return reply({ value: state.solana[first]?.sol ?? 0 });
      if (method === "getSignaturesForAddress") {
        const own = state.solanaPast.filter((t) => t.accounts.includes(first));
        return reply(
          own.map(({ signature, blockTime, meta }) => ({ signature, blockTime, err: meta.err }))
        );
      }
      if (method === "getTransactionsForAddress") {
        if (!state.solanaPages) {
          return send(200, {
            jsonrpc: "2.0",
            id,
            error: { code: -32601, message: "No such method" },
          });
        }
        const own = state.solanaPast.filter((t) => t.accounts.includes(first) && !t.meta.err);
        const start = Number(second.paginationToken ?? 0);
        const end = start + second.limit;
        return reply({
          data: own.slice(start, end).map((t) => ({
            ...t,
            transaction: { ...t.transaction, signatures: [t.signature] },
          })),
          paginationToken: end < own.length ? String(end) : null,
        });
      }
      if (method === "getTransaction") {
        return reply(state.solanaPast.find((t) => t.signature === first) ?? null);
      }
      if (method === "getEpochInfo") return reply({ epoch: state.solanaEpoch });
      // Two days for each epoch, up to today.
      if (method === "getBlockTime") {
        return reply(Math.floor(Date.now() / 1000) - (state.solanaEpoch - first) * 2 * 86_400);
      }
      if (method === "getMultipleAccounts") {
        return reply({
          value: first.map((key) => {
            const stake = state.solanaStakes[key];
            const delegation = stake && {
              activationEpoch: String(stake.from),
              deactivationEpoch: String(stake.until ?? "18446744073709551615"),
            };
            return { data: { parsed: { info: { stake: stake ? { delegation } : null } } } };
          }),
        });
      }
      if (method === "getInflationReward") {
        if (state.solanaRewardsDown) return send(503, {});
        const { epoch } = second;
        return reply(
          first.map((key) => {
            const { from, until = Infinity, start, each, added = [] } = state.solanaStakes[key];
            if (epoch <= from || epoch > until) return null;
            const more = added.reduce((sum, [when, sats]) => sum + (when <= epoch ? sats : 0), 0);
            const postBalance = start + (epoch - from) * each + more;
            return { amount: each, postBalance, effectiveSlot: epoch, epoch };
          })
        );
      }
      if (method === "getProgramAccounts") {
        // As Alchemy does on its free plan.
        if (req.url === "/solana-strict") return send(429, {});
        const { staked = [] } = state.solana[second.filters[0].memcmp.bytes] ?? {};
        return reply(
          staked.map((lamports, i) => ({ pubkey: `stake-${i}`, account: { lamports } }))
        );
      }
      const { tokens = [] } = state.solana[first] ?? {};
      const isOlder = second.programId.startsWith("Tokenkeg");
      const value = (isOlder ? tokens : []).map(([mint, amount, decimals]) => ({
        pubkey: `account-${mint}`,
        account: { data: { parsed: { info: { mint, tokenAmount: { amount, decimals } } } } },
      }));
      return reply({ value });
    }
    if (req.method === "POST") {
      const network = req.url.match(/^\/(base|arbitrum|optimism|polygon|bsc|avax)(\/|$)/)?.[1];
      if (state.rpcDown || state.unreachable.has(network)) return send(503, {});
      if (state.alchemyBusy > 0) {
        state.alchemyBusy--;
        return send(429, {});
      }
      let text = "";
      for await (const chunk of req) text += chunk;
      const body = JSON.parse(text);
      return send(200, Array.isArray(body) ? body.map((b) => rpc(b, network)) : rpc(body, network));
    }

    const url = new URL(req.url, "http://localhost");
    const { pathname } = url;
    if (pathname.endsWith("/getNFTsForOwner")) {
      const network = pathname.split("/")[1];
      if (state.unreachable.has(network)) return send(503, {});
      if (state.alchemyBusy > 0) {
        state.alchemyBusy--;
        return send(429, {});
      }
      const skipsJunk = url.searchParams.has("excludeFilters[]");
      if (skipsJunk && state.keepsJunk) return send(400, {});
      const own = (state.nfts[network] ?? []).filter((n) => !skipsJunk || !n.contract.isSpam);
      const start = Number(url.searchParams.get("pageKey") ?? 0);
      const end = start + 100;
      return send(200, {
        ownedNfts: own.slice(start, end),
        pageKey: end < own.length ? String(end) : undefined,
      });
    }
    if (pathname === "/rates") {
      // Shaped like Frankfurter, with a rate for each week. The central bank began in 2017.
      if (state.ratesDown) return send(503, {});
      if (state.ratesBusy > 0) {
        state.ratesBusy--;
        return send(429, {});
      }
      state.dailyRatesAsked.push(url.search);
      const quote = url.searchParams.get("quotes");
      const isBank = url.searchParams.has("providers");
      const rows = [];
      for (let at = Date.UTC(isBank ? 2017 : 2009, 0, 2); at < Date.now(); at += 7 * 864e5) {
        const date = new Date(at).toISOString().slice(0, 10);
        rows.push({ date, base: "USD", quote, rate: isBank ? 0.8 : 0.5 });
      }
      return send(200, quote === "ZMW" ? [] : rows);
    }
    if (pathname === "/exchange_rates") {
      if (state.ratesDown) return send(503, {});
      const rate = (value, type = "fiat") => ({ value, type });
      const rates = { usd: rate(5e4), eur: rate(4.5e4), mxn: rate(1e6), clp: rate(5e7) };
      return send(200, { rates: { btc: rate(1, "crypto"), ...rates } });
    }
    if (pathname.includes("/token_security")) {
      state.safetyCalls++;
      if (state.safetyDown) return send(200, { code: 4029, message: "too many requests" });
      const address = url.searchParams.get("contract_addresses");
      const token = state.safety[address];
      return send(200, { code: 1, message: "OK", result: token ? { [address]: token } : {} });
    }
    if (pathname === "/IsHoneypot") {
      if (state.saleTestDown) return send(500, {});
      const test = state.saleTests[url.searchParams.get("address")];
      return test ? send(200, test) : send(404, { code: 404, error: "Token not found" });
    }
    if (pathname.startsWith("/coins/") || pathname === "/global") {
      state.marketCalls++;
      const isDown = state.marketDown || (state.totalsDown && pathname === "/global");
      return isDown ? send(429, {}) : send(200, market(url));
    }
    if (pathname === "/fred/series/observations") {
      if (!url.searchParams.get("api_key")) return send(400, {});
      if (url.searchParams.get("series_id") === "CPIAUCNS") {
        // Prices in the shops rose by a tenth at the start of 2025. One month is missing.
        const months = ["2015-01", "2024-12", "2025-01", "2025-09", "2025-10", "2025-11"];
        const observations = months.map((month) => ({
          date: `${month}-01`,
          value: month === "2025-10" ? "." : month < "2025" ? "300" : "330",
        }));
        return state.pricesDown ? send(503, {}) : send(200, { observations });
      }
      // It doubled at the start of 2025.
      const closes = {
        "2024-02-28": "3000",
        "2024-12-31": "3000",
        "2025-01-01": ".",
        "2025-01-02": "6000",
      };
      const observations = Object.entries(closes).map(([date, value]) => ({ date, value }));
      return state.pricesDown ? send(503, {}) : send(200, { observations });
    }
    if (pathname === "/pools") {
      const pool = (project, symbol, apyMean30d, tvlUsd = 1e9) => ({
        project,
        symbol,
        apyMean30d,
        tvlUsd,
      });
      const data = [
        // The same token in a lending market, and on a second network.
        pool("aave-v3", "STETH", 0.01, 9e9),
        pool("lido", "STETH", 9, 1e6),
        pool("lido", "stETH", 2.8),
        pool("binance-staked-eth", "WBETH", 2.3),
        pool("rocket-pool", "RETH", 2.2),
        pool("jito-liquid-staking", "JITOSOL", 5),
        pool("marinade-liquid-staking", "MSOL", 6),
        pool("justlend-strx", "STRX", null),
      ];
      return state.pricesDown ? send(503, {}) : send(200, { data });
    }
    if (pathname === "/token-list") return send(200, { tokens: TOKEN_LIST });
    if (state.pricesDown) return send(503, {});
    const coins = decodeURIComponent(pathname.split("/").pop()).split(",");
    const lookup = (coin) =>
      state.prices[coin === "coingecko:ethereum" ? "native" : coin.replace("ethereum:", "")];
    const known = coins.filter((coin) => lookup(coin));
    if (pathname.startsWith("/percentage/")) {
      return send(200, {
        coins: Object.fromEntries(known.map((coin) => [coin, lookup(coin).change24h])),
      });
    }
    const timestamp = Math.floor(Date.now() / 1000);
    if (pathname.startsWith("/prices/historical/")) {
      // Half of today's price on any day more than two days ago.
      const asked = Number(pathname.split("/")[3]);
      const isOld = asked < timestamp - 2 * 24 * 60 * 60;
      const ago = Math.floor(timestamp / 86_400) - Math.floor(asked / 86_400);
      return send(200, {
        coins: Object.fromEntries(
          known.map((coin) => {
            const { usd, past, daily } = lookup(coin);
            return [coin, { price: daily?.(ago) ?? (isOld ? (past ?? usd * 0.5) : usd) }];
          })
        ),
      });
    }
    if (pathname.startsWith("/chart/")) {
      const start = Number(url.searchParams.get("start")) || timestamp - 7 * 24 * 60 * 60;
      const points = (coin) => {
        const { usd, days = 7, past, daily } = lookup(coin);
        if (url.searchParams.get("period") === "1d") {
          // Like the prices of single days above.
          const day = 24 * 60 * 60;
          return Array.from({ length: Number(url.searchParams.get("span")) }, (_, i) => ({
            timestamp: start + i * day - 1,
            // A test can say what it cost, by how many days ago that was.
            price:
              daily?.(Math.floor(timestamp / day) - Math.floor((start + i * day) / day)) ??
              past ??
              usd * (start + i * day < timestamp - 2 * day ? 0.5 : 1),
          })).filter((p) => p.timestamp <= timestamp);
        }
        const count = days * 6;
        return Array.from({ length: count }, (_, i) => ({
          timestamp: timestamp - (count - 1 - i) * 4 * 60 * 60,
          price: usd * (0.9 + (0.1 * (i + 1)) / count),
        })).filter((p) => p.timestamp >= start);
      };
      return send(200, {
        coins: Object.fromEntries(known.map((coin) => [coin, { prices: points(coin) }])),
      });
    }
    return send(200, {
      coins: Object.fromEntries(
        known.map((coin) => [
          coin,
          {
            price: lookup(coin).usd,
            symbol: lookup(coin).symbol,
            confidence: lookup(coin).confidence ?? 0.99,
            timestamp,
          },
        ])
      ),
    });
  });

  return {
    state,
    listen: (port = 0) =>
      new Promise((resolve) => {
        server.listen(port, "127.0.0.1", () =>
          resolve(`http://127.0.0.1:${server.address().port}`)
        );
      }),
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
