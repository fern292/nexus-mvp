import {
  BaseError,
  ContractFunctionRevertedError,
  ContractFunctionZeroDataError,
  createPublicClient,
  erc1271Abi,
  erc20Abi,
  fallback,
  getAddress,
  hashMessage,
  http,
  isAddress,
  parseAbi,
  verifyMessage,
  type Address,
  type Hex,
} from "viem";
import { arbitrum, avalanche, base, bsc, mainnet, optimism, polygon } from "viem/chains";
import { normalize } from "viem/ens";
import { askAlchemy } from "@/lib/ask-alchemy";
import { addressOn, ETHEREUM, keyOf, type Network } from "@/lib/networks";
import type { Token } from "@/lib/tokens";
import { logError } from "@/lib/log";

export interface Holding extends Token {
  /** Raw integer balance, as the contract returns it. */
  balance: string;
  /** The service it is lent out on. */
  lentOn?: string;
}

/** Tells a coin that is lent out from the same coin in the wallet itself. */
export const spotOf = (contract: string, lentOn?: string | null) =>
  lentOn ? `${contract} ${lentOn}` : contract;

export interface HoldingsResult {
  holdings: Holding[];
  /** Coins, as `spotOf` tells them apart, that did not answer. Their stored balances must be left alone. */
  unread: string[];
}

const CHAINS = [mainnet, base, arbitrum, optimism, polygon, bsc, avalanche];
const MAX_DISCOVERED = 400;

function rpcUrls(network: Network): string[] {
  // ETHEREUM_RPC_URL, BASE_RPC_URL and so on.
  const own = process.env[`${network.key.toUpperCase()}_RPC_URL`];
  if (own) return [own];
  const alchemy = alchemyUrl(network);
  return alchemy ? [alchemy, ...network.rpcs] : network.rpcs;
}

export function alchemyUrl(network: Network): string | null {
  const key = process.env.ALCHEMY_API_KEY;
  const test = process.env.ALCHEMY_API_URL;
  const start = test ? `${test}/${network.key}` : `https://${network.alchemy}.g.alchemy.com/v2`;
  return key ? `${start}/${key}` : null;
}

export function client(network = ETHEREUM) {
  // Nobody should wait long for a network they may have nothing on.
  const patience =
    network === ETHEREUM ? { timeout: 10_000, retryCount: 1 } : { timeout: 6_000, retryCount: 0 };
  return createPublicClient({
    chain: CHAINS.find((c) => c.id === network.id)!,
    transport: fallback(rpcUrls(network).map((url) => http(url, patience))),
  });
}

/** Every ERC-20 a wallet has a balance of, from Alchemy's index. */
async function discoverContracts(address: string, network: Network): Promise<string[]> {
  const url = alchemyUrl(network);
  if (!url) return [];

  const found: string[] = [];
  let pageKey: string | undefined;
  const until = Date.now() + 10_000;
  do {
    const body = JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "alchemy_getTokenBalances",
      params: [address, "erc20", ...(pageKey ? [{ pageKey }] : [])],
    });
    const headers = { "Content-Type": "application/json" };
    const res = await askAlchemy(url, { method: "POST", headers, body }, until);
    if (!res.ok) throw new Error(`Alchemy answered HTTP ${res.status}`);
    const json = (await res.json()) as {
      result?: {
        tokenBalances: Array<{ contractAddress: string; tokenBalance: string | null }>;
        pageKey?: string;
      };
      error?: { message: string };
    };
    if (!json.result) throw new Error(json.error?.message ?? "Alchemy returned no result");
    for (const row of json.result.tokenBalances) {
      if (row.tokenBalance && /[1-9a-f]/i.test(row.tokenBalance.slice(2))) {
        found.push(row.contractAddress.toLowerCase());
      }
    }
    pageKey = json.result.pageKey;
  } while (pageKey && found.length < MAX_DISCOVERED);

  return found.slice(0, MAX_DISCOVERED);
}

/**
 * Read a wallet's balances from one network: the coin it runs on and its ERC-20 tokens.
 * Throws when the network cannot be reached at all, so callers never mistake an outage
 * for an empty wallet.
 */
export async function getHoldings(
  walletAddress: string,
  network = ETHEREUM
): Promise<HoldingsResult> {
  const address = getAddress(walletAddress);
  const rpc = client(network);

  let discovered: string[] = [];
  let discoveryFailed = false;
  try {
    discovered = await discoverContracts(address, network);
  } catch (err) {
    // The known tokens below still work without it.
    logError(`[chain] Token discovery on ${network.name} failed:`, err);
    discoveryFailed = true;
  }

  const known = new Set(network.tokens.map((token) => token.address));
  // The coin the network runs on is read by itself, and would count twice.
  if (network.nativeAddress) known.add(network.nativeAddress);
  const extra = discovered.filter((contract) => !known.has(contract));

  const [nativeBalance, knownBalances, extraDetails] = await Promise.all([
    rpc.getBalance({ address }),
    rpc.multicall({
      contracts: network.tokens.map((token) => ({
        address: token.address as Address,
        abi: erc20Abi,
        functionName: "balanceOf" as const,
        args: [address] as const,
      })),
    }),
    extra.length === 0
      ? []
      : rpc.multicall({
          contracts: extra.flatMap((contract) => {
            const base = { address: contract as Address, abi: erc20Abi } as const;
            return [
              { ...base, functionName: "balanceOf", args: [address] } as const,
              { ...base, functionName: "decimals" } as const,
              { ...base, functionName: "symbol" } as const,
              { ...base, functionName: "name" } as const,
            ];
          }),
        }),
  ]);

  const holdings: Holding[] = [];
  const unread: string[] = [];

  if (nativeBalance > BigInt(0)) {
    holdings.push({ ...network.native, balance: nativeBalance.toString() });
  }

  network.tokens.forEach(({ contract, symbol, name, decimals, lentOn }, i) => {
    const result = knownBalances[i];
    if (result.status !== "success") unread.push(spotOf(contract, lentOn));
    else if (result.result > BigInt(0)) {
      const balance = result.result.toString();
      holdings.push({ contract, symbol, name, decimals, balance, lentOn });
    }
  });

  // One token failing is normal. All of them failing means the call itself failed.
  if (unread.length === network.tokens.length) {
    throw new Error(`${network.name} did not return any token balances`);
  }

  extra.forEach((address, i) => {
    const contract = keyOf(network, address);
    const [balance, decimals, symbol, name] = extraDetails.slice(i * 4, i * 4 + 4);
    if (balance?.status !== "success" || decimals?.status !== "success") {
      unread.push(contract);
      return;
    }
    if ((balance.result as bigint) === BigInt(0)) return;
    holdings.push({
      contract,
      balance: (balance.result as bigint).toString(),
      decimals: Number(decimals.result),
      symbol: symbol?.status === "success" ? cleanLabel(symbol.result) : "",
      name: name?.status === "success" ? cleanLabel(name.result) : "",
    });
  });

  return { holdings, unread: discoveryFailed ? [...unread, "*"] : unread };
}

const multicall3Extras = parseAbi([
  "function getEthBalance(address account) view returns (uint256 balance)",
]);

/** With an Alchemy key a full sync can turn up any token. Without one it reads a fixed list. */
export const findsEveryToken = () => Boolean(process.env.ALCHEMY_API_KEY);

/**
 * Balances of several wallets on one network, by address and coin, in as few requests as possible.
 * What didn't answer is left out. For a quick look at whether anything changed.
 */
export async function peekBalances(
  wallets: Array<{ address: string; contracts: string[] }>,
  network = ETHEREUM
): Promise<Map<string, Map<string, string>>> {
  const asked = wallets.flatMap(({ address, contracts }) =>
    contracts.flatMap((contract) => {
      const isNative = contract === network.native.contract;
      const token = isNative ? null : addressOn(network, contract);
      return isNative || token ? [{ address, contract, token }] : [];
    })
  );
  const results = await client(network).multicall({
    // About 300 balances a request, where the default would be 28.
    batchSize: 12_000,
    contracts: asked.map(({ address, token }) =>
      token === null
        ? {
            address: mainnet.contracts.multicall3.address,
            abi: multicall3Extras,
            functionName: "getEthBalance" as const,
            args: [address as Address] as const,
          }
        : {
            address: token as Address,
            abi: erc20Abi,
            functionName: "balanceOf" as const,
            args: [address as Address] as const,
          }
    ),
  });
  const balances = new Map(wallets.map((w) => [w.address, new Map<string, string>()]));
  asked.forEach(({ address, contract }, i) => {
    const result = results[i];
    if (result.status === "success") {
      balances.get(address)!.set(contract, String(result.result));
    }
  });
  return balances;
}

/** What an ERC-20 contract says about itself. Null when the address isn't one. */
export async function readToken(contract: string): Promise<Token | null> {
  const rpc = client();
  const base = { address: contract as Address, abi: erc20Abi } as const;
  // Throws when Ethereum can't be reached. The multicall below would only report failed calls.
  if (!(await rpc.getCode({ address: base.address }))) return null;
  const [decimals, symbol, name, supply] = await rpc.multicall({
    contracts: [
      { ...base, functionName: "decimals" },
      { ...base, functionName: "symbol" },
      { ...base, functionName: "name" },
      { ...base, functionName: "totalSupply" },
    ],
  });
  if (decimals.status !== "success" || supply.status !== "success") return null;
  return {
    contract: contract.toLowerCase(),
    decimals: decimals.result,
    symbol: symbol.status === "success" ? cleanLabel(symbol.result) : "",
    name: name.status === "success" ? cleanLabel(name.result) : "",
  };
}

/** Anyone can deploy a token with any name, so keep names short and printable. */
export function cleanLabel(value: unknown): string {
  return String(value)
    .replace(/[^\x20-\x7e]/g, "")
    .trim()
    .slice(0, 40);
}

/** Accepts a 0x address or an ENS name. Returns null when it is neither. */
export async function resolveAddress(
  input: string
): Promise<{ address: string; ensName: string | null } | null> {
  const value = input.trim();
  if (isAddress(value, { strict: false })) return { address: value.toLowerCase(), ensName: null };
  if (!/^[^\s]+\.[^\s]+$/.test(value) || value.length > 255) return null;

  let name: string;
  try {
    name = normalize(value);
  } catch {
    return null;
  }
  const address = await client().getEnsAddress({ name });
  return address ? { address: address.toLowerCase(), ensName: name } : null;
}

/** The ENS name an address goes by, or null. */
export async function readName(address: string): Promise<string | null> {
  return client().getEnsName({ address: getAddress(address) });
}

const ERC1271_VALID = "0x1626ba7e";

/** What EIP-7702 leaves on an account that also runs wallet code but keeps its original key. */
export const isKeyKeepingDelegation = (code: Hex) => /^0xef0100[0-9a-f]{40}$/i.test(code);

/**
 * Whether an account stands behind a signed message right now. Throws when Ethereum can't be
 * reached, because the answer depends on the account and not on the signature alone.
 *
 * An account can hand control to a contract, and is expected to be able to retire its original
 * key that way when it moves to a quantum-resistant one (EIP-7851, EIP-8141). The old key still
 * makes signatures that look right, so it only counts while the account has no code or a plain
 * EIP-7702 delegation, which is the rule EIP-8151 sets for Ethereum itself. For every other
 * account the contract decides (ERC-1271), whatever kind of signature it uses.
 */
export async function isSignedBy(
  address: Address,
  message: string,
  signature: Hex
): Promise<boolean> {
  const rpc = client();
  const code = await rpc.getCode({ address });

  if (!code || isKeyKeepingDelegation(code)) {
    const matches = await verifyMessage({ address, message, signature }).catch(() => false);
    if (matches || !code) return matches;
  }

  try {
    const answer = await rpc.readContract({
      address,
      abi: erc1271Abi,
      functionName: "isValidSignature",
      args: [hashMessage(message), signature],
    });
    return answer === ERC1271_VALID;
  } catch (err) {
    const refused =
      err instanceof BaseError &&
      err.walk(
        (e) =>
          e instanceof ContractFunctionRevertedError || e instanceof ContractFunctionZeroDataError
      );
    if (refused) return false;
    throw err;
  }
}
