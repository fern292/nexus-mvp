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
  toFunctionSelector,
} from "viem";

const GET_ETH_BALANCE = toFunctionSelector("getEthBalance(address)");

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

export function createFakeEthereum() {
  const state = {
    /** @type {Record<string, { eth: bigint, tokens: Record<string, bigint> }>} by address */
    wallets: {},
    /** @type {{ eth: bigint, tokens: Record<string, bigint> } | null} what every other address holds */
    everyoneElse: null,
    /** @type {Record<string, { usd: number, change24h: number, confidence?: number, days?: number }>} by contract; days of price history */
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
    rpcDown: false,
    pricesDown: false,
    /** Contracts whose balanceOf reverts. */
    broken: /** @type {Set<string>} */ (new Set()),
  };

  const walletOf = (owner) => state.wallets[owner.toLowerCase()] ?? state.everyoneElse;
  const balanceOf = (contract, owner) => walletOf(owner)?.tokens?.[contract.toLowerCase()] ?? 0n;

  function call({ to, data }) {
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
    const { args } = decodeFunctionData({ abi: multicall3Abi, data });
    const results = args[0].map(({ target, callData }) => {
      if (state.broken.has(target.toLowerCase())) return { success: false, returnData: "0x" };
      if (callData.startsWith(GET_ETH_BALANCE)) {
        const owner = `0x${callData.slice(-40)}`;
        return { success: true, returnData: numberToHex(walletOf(owner)?.eth ?? 0n, { size: 32 }) };
      }
      const { functionName, args: inner } = decodeFunctionData({ abi: erc20Abi, data: callData });
      if (functionName !== "balanceOf") {
        const info = { totalSupply: 1n, ...state.tokenInfo[target.toLowerCase()] };
        if (info.symbol === undefined) return { success: false, returnData: "0x" };
        const result = info[functionName];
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
          result: balanceOf(target, inner[0]),
        }),
      };
    });
    return encodeFunctionResult({
      abi: multicall3Abi,
      functionName: "aggregate3",
      result: results,
    });
  }

  function rpc({ id, method, params }) {
    const reply = (result) => ({ jsonrpc: "2.0", id, result });
    if (method === "eth_chainId") return reply("0x1");
    if (method === "eth_blockNumber") return reply("0x1");
    if (method === "eth_getBalance") {
      return reply(numberToHex(walletOf(params[0])?.eth ?? 0n));
    }
    if (method === "eth_getCode") {
      const address = params[0].toLowerCase();
      return reply(state.accounts[address]?.code ?? (state.tokenInfo[address] ? "0x60" : "0x"));
    }
    if (method === "eth_call") return reply(call(params[0]));
    return { jsonrpc: "2.0", id, error: { code: -32601, message: `No ${method} here` } };
  }

  const server = createServer(async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "POST") {
      if (state.rpcDown) return send(503, {});
      let text = "";
      for await (const chunk of req) text += chunk;
      const body = JSON.parse(text);
      return send(200, Array.isArray(body) ? body.map(rpc) : rpc(body));
    }

    const { pathname } = new URL(req.url, "http://localhost");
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
    if (pathname.startsWith("/chart/")) {
      const points = (coin) => {
        const { usd, days = 7 } = lookup(coin);
        const count = days * 6;
        return Array.from({ length: count }, (_, i) => ({
          timestamp: timestamp - (count - 1 - i) * 4 * 60 * 60,
          price: usd * (0.9 + (0.1 * (i + 1)) / count),
        }));
      };
      return send(200, {
        coins: Object.fromEntries(known.map((coin) => [coin, { prices: points(coin) }])),
      });
    }
    return send(200, {
      coins: Object.fromEntries(
        known.map((coin) => [
          coin,
          { price: lookup(coin).usd, confidence: lookup(coin).confidence ?? 0.99, timestamp },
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
