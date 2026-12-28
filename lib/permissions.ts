import {
  BaseError,
  erc20Abi,
  HttpRequestError,
  parseAbi,
  RpcRequestError,
  TimeoutError,
  type Address,
  type Hex,
} from "viem";
import { alchemyUrl, cleanLabel, client, isKeyKeepingDelegation } from "@/lib/chain";
import { inParallel } from "@/lib/in-parallel";
import { logError } from "@/lib/log";
import { addressOn, NETWORKS, type Network } from "@/lib/networks";
import { listTransfers } from "@/lib/wallet-history";

/** Someone who may take coins out of a wallet without asking again, until that is canceled. */
export interface Permission {
  network: string;
  /** The number of that network, for the page where it can be canceled. */
  chainId: number;
  symbol: string;
  /** Everything in a collection, such as pictures, and not an amount of a coin. */
  isCollection: boolean;
  spender: string;
  /** The app behind that address, when it is a well-known one. */
  app: string | null;
  /** Whether it is somebody's own address, where an app would have a contract. */
  isPerson: boolean;
  /** Null when there is no limit. */
  amount: number | null;
  /** What could be taken right now. */
  atRiskUsd: number;
}

export interface Permissions {
  permissions: Permission[];
  /** The first day that was looked at, when the wallet did more than Nexus reads. */
  since: string | null;
  /** Networks that couldn't be read just now. */
  unread: string[];
  /** Made up, for the demo. */
  isExample: boolean;
}

/** What a wallet has of a coin, as Nexus keeps it. */
export interface Held {
  contract: string;
  chainId: number;
  lentOn: string | null;
  balance: string;
  valueUsd: number | null;
}

/**
 * Apps by the contract that asks for permission. An address belongs to the same maker on every
 * network. Only add one after looking it up: a wrong name here would make a thief look safe.
 */
const APPS: Record<string, string> = {
  "0x000000000022d473030f116ddee9f6b43ac78ba3": "Permit2 (Uniswap)",
  "0x7a250d5630b4cf539739df2c5dacb4c659f2488d": "Uniswap",
  "0xe592427a0aece92de3edee1f18e0157c05861564": "Uniswap",
  "0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45": "Uniswap",
  "0x66a9893cc07d91d95644aedd05d03f95e1dba8af": "Uniswap",
  "0x2626664c2603336e57b271c5c0b26f421741e481": "Uniswap",
  "0x4752ba5dbc23f44d87826276bf6fd6b1c372ad24": "Uniswap",
  "0x6ff5693b99212da76ad316178a184ab56d299b43": "Uniswap",
  "0x1111111254eeb25477b68fb85ed929f73a960582": "1inch",
  "0x111111125421ca6dc452d289314280a0f8842a65": "1inch",
  "0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2": "Aave",
  "0xa238dd80c259a72e81d7e4664a9801593f98d1c5": "Aave",
  "0x794a61358d6845594f94dc1db02a252b5b4814ad": "Aave",
  "0x1e0049783f008a0085193e00003d00cd54003c71": "OpenSea",
  "0xc92e8bdf79f0507f65a392b0ab4667716bfe0110": "CoW Swap",
  "0xdef1c0ded9bec7f1a1670819833240f027b25eff": "0x",
  "0x881d40237659c251811cec9c364ef91dc08d300c": "MetaMask Swaps",
  "0x216b4b4ba9f3e719726886d34a177484278bfcae": "ParaSwap",
  "0x1231deb6f5749ef6ce6943a275a1d3e7486f4eae": "LI.FI",
  "0xd9e1ce17f2641f24ae83637ab66a2cca9c378b9f": "SushiSwap",
  "0xba12222222228d8ba445958a75a0704d566bf2c8": "Balancer",
  "0xc3d688b66703497daa19211eedff47f25384cdc3": "Compound",
};

const ABI = [
  ...erc20Abi,
  ...parseAbi([
    "function supportsInterface(bytes4 id) view returns (bool)",
    "function isApprovedForAll(address owner, address operator) view returns (bool)",
  ]),
] as const;
/** What the two kinds of collections say they are. */
const COLLECTIONS: Hex[] = ["0x80ac58cd", "0xd9b67a26"];

/** Calls that let someone else move coins: approve, increaseAllowance and setApprovalForAll. */
const GIVES = ["0x095ea7b3", "0x39509351", "0xa22cb465"];
/** Nobody has this much of anything, so it stands for "as much as you like". */
const NO_LIMIT = BigInt(2) ** BigInt(95);

const TIME_TO_READ_MS = 40_000;
const MAX_CONTRACTS = 400;
const MAX_CALLS = 200;
const MAX_CHECKS = 2_000;
const BATCH = 25;

/** Several questions in one request. What is refused for being too much at once is asked again. */
async function askBatch<T>(
  network: Network,
  method: string,
  params: unknown[][],
  until: number
): Promise<T[]> {
  const answers = new Map<number, T>();
  const starts = Array.from({ length: Math.ceil(params.length / BATCH) }, (_, i) => i * BATCH);
  const { count, error } = await inParallel(starts, 2, until, async (start) => {
    const ids = params.slice(start, start + BATCH).map((_, i) => start + i);
    for (;;) {
      const left = ids.filter((id) => !answers.has(id));
      const res = await fetch(alchemyUrl(network)!, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          left.map((id) => ({ jsonrpc: "2.0", id, method, params: params[id] }))
        ),
        cache: "no-store",
        signal: AbortSignal.timeout(Math.max(1, Math.min(15_000, until - Date.now()))),
      });
      if (!res.ok && res.status !== 429) throw new Error(`Alchemy answered HTTP ${res.status}`);
      const said = (await res.json().catch(() => null)) as unknown;
      for (const { id, result } of Array.isArray(said) ? said : []) {
        if (result !== undefined) answers.set(id, result as T);
      }
      if (ids.every((id) => answers.has(id))) return;
      if (Date.now() + 1_500 > until) throw new Error(`Alchemy didn't answer every ${method}`);
      await new Promise((done) => setTimeout(done, 1_500));
    }
  });
  if (count < starts.length) throw error ?? new Error(`${network.name} took too long`);
  return params.map((_, i) => answers.get(i)!);
}

/** A contract that says no is normal. A network that doesn't answer must not look like that. */
function stopIfDown(results: Array<{ error?: unknown }>) {
  for (const { error } of results) {
    const cause =
      error instanceof BaseError &&
      error.walk(
        (e) =>
          e instanceof HttpRequestError || e instanceof TimeoutError || e instanceof RpcRequestError
      );
    if (cause) throw cause;
  }
}

type Found = Omit<Permission, "atRiskUsd"> & { token: string; raw: bigint };

/**
 * The permissions on one network that still stand. There is no list of them to ask for. The wallet
 * itself gave them though, by calling the coin's contract, so those calls are opened to see who
 * it was given to. Then each contract says what is left of it today.
 */
async function readNetwork(owner: string, network: Network, held: Held[], until: number) {
  const rpc = client(network);
  const { found, hasMore } = await listTransfers(network, "fromAddress", owner, {
    category: ["external", "erc20"],
    excludeZeroValue: false,
  });
  // Sending a coin is a call to its contract too, and far more common.
  const sent = new Set(
    found
      .filter((t) => t.category === "erc20")
      .map((t) => `${t.hash} ${t.rawContract.address?.toLowerCase()}`)
  );
  const calls = found.filter(
    (t) =>
      t.category === "external" &&
      t.to &&
      BigInt(t.rawContract.value ?? 0) === BigInt(0) &&
      !sent.has(`${t.hash} ${t.to.toLowerCase()}`)
  );
  const called = [...new Set(calls.map((t) => t.to!.toLowerCase()))];
  const contracts = called.slice(0, MAX_CONTRACTS);
  const kinds = await rpc.multicall({
    batchSize: 12_000,
    contracts: contracts.flatMap((address) => [
      { address: address as Address, abi: ABI, functionName: "decimals" as const },
      ...COLLECTIONS.map((id) => ({
        address: address as Address,
        abi: ABI,
        functionName: "supportsInterface" as const,
        args: [id] as const,
      })),
    ]),
  });
  stopIfDown(kinds);
  const coins = new Set<string>();
  const collections = new Set<string>();
  contracts.forEach((address, i) => {
    const [decimals, ...isKind] = kinds.slice(i * 3, i * 3 + 3);
    if (isKind.some((k) => k.result === true)) collections.add(address);
    else if (decimals.status === "success") coins.add(address);
  });

  const toTokens = calls.filter((t) => {
    const to = t.to!.toLowerCase();
    return coins.has(to) || collections.has(to);
  });
  const opened = toTokens.slice(0, MAX_CALLS);
  const inputs = await askBatch<{ input: string } | null>(
    network,
    "eth_getTransactionByHash",
    opened.map((t) => [t.hash]),
    until
  );
  /** By contract and who may take from it. */
  const pairs = new Set<string>();
  const spenders = new Set(Object.keys(APPS));
  opened.forEach((t, i) => {
    const input = inputs[i]?.input.toLowerCase() ?? "";
    if (!GIVES.includes(input.slice(0, 10)) || input.length < 74) return;
    const spender = `0x${input.slice(34, 74)}`;
    const token = t.to!.toLowerCase();
    pairs.add(`${token} ${spender}`);
    if (coins.has(token)) spenders.add(spender);
  });
  // Some apps only have a message signed, which isn't a call. So what is there is checked as well.
  for (const { contract, chainId } of held) {
    const token = chainId === network.id ? addressOn(network, contract) : null;
    if (token) for (const spender of spenders) pairs.add(`${token.toLowerCase()} ${spender}`);
  }

  const checked = [...pairs].slice(0, MAX_CHECKS).map((pair) => pair.split(" ") as Address[]);
  const left = await rpc.multicall({
    batchSize: 12_000,
    contracts: checked.map(([address, spender]) =>
      collections.has(address)
        ? ({
            address,
            abi: ABI,
            functionName: "isApprovedForAll",
            args: [owner as Address, spender],
          } as const)
        : ({
            address,
            abi: ABI,
            functionName: "allowance",
            args: [owner as Address, spender],
          } as const)
    ),
  });
  stopIfDown(left);
  const standing = checked.flatMap(([token, spender], i) => {
    const { result } = left[i];
    return result ? [{ token, spender, raw: result === true ? BigInt(1) : result }] : [];
  });

  const who = [...new Set(standing.map((s) => s.spender))];
  const [details, codes] = await Promise.all([
    rpc.multicall({
      contracts: standing.flatMap(({ token: address }) => [
        { address, abi: ABI, functionName: "symbol" as const },
        { address, abi: ABI, functionName: "name" as const },
        { address, abi: ABI, functionName: "decimals" as const },
      ]),
    }),
    askBatch<Hex>(
      network,
      "eth_getCode",
      who.map((address) => [address, "latest"]),
      until
    ),
  ]);
  stopIfDown(details);
  const people = new Set(
    who.filter((_, i) => codes[i] === "0x" || isKeyKeepingDelegation(codes[i]))
  );
  const permissions = standing.map(({ token, spender, raw }, i): Found => {
    const known = network.tokens.find((t) => t.address === token);
    const [symbol, name, decimals] = details.slice(i * 3, i * 3 + 3).map((d) => d.result);
    const isCollection = collections.has(token);
    return {
      network: network.name,
      chainId: network.id,
      symbol:
        known?.symbol ?? cleanLabel((isCollection && name) || symbol || name || token.slice(0, 10)),
      isCollection,
      spender,
      app: APPS[spender] ?? null,
      isPerson: people.has(spender),
      amount:
        isCollection || raw >= NO_LIMIT
          ? null
          : Number(raw) / 10 ** Number(decimals ?? known?.decimals ?? 18),
      token,
      raw,
    };
  });
  const oldest =
    opened.length < toTokens.length
      ? opened.at(-1)
      : hasMore || contracts.length < called.length
        ? found.at(-1)
        : undefined;
  return { permissions, since: oldest?.metadata.blockTimestamp.slice(0, 10) ?? null };
}

/** What someone could take right now: what is there, up to what they may have. */
function riskOf(permission: Found, network: Network, held: Held[]) {
  if (permission.isCollection) return 0;
  const known = network.tokens.find((t) => t.address === permission.token);
  const asset = held.find(
    (h) =>
      h.chainId === network.id &&
      (known
        ? h.contract === known.contract && (h.lentOn ?? undefined) === known.lentOn
        : addressOn(network, h.contract) === permission.token)
  );
  const balance = BigInt(asset?.balance ?? 0);
  if (balance === BigInt(0) || !asset?.valueUsd) return 0;
  return permission.raw >= balance
    ? asset.valueUsd
    : (asset.valueUsd * Number(permission.raw)) / Number(balance);
}

/** People first, as that is hardly ever right, and then what could cost the most. */
const byConcern = (a: Permission, b: Permission) =>
  Number(b.isPerson) - Number(a.isPerson) ||
  b.atRiskUsd - a.atRiskUsd ||
  Number(a.app !== null) - Number(b.app !== null);

/** Who may move coins out of a wallet, on every network. Throws when none of them answers. */
export async function readPermissions(owner: string, held: Held[]): Promise<Permissions> {
  const until = Date.now() + TIME_TO_READ_MS;
  const unread: string[] = [];
  const days: string[] = [];
  const all = await Promise.all(
    NETWORKS.map(async (network) => {
      try {
        const { permissions, since } = await readNetwork(owner, network, held, until);
        if (since) days.push(since);
        return permissions.map(({ token, raw, ...permission }) => ({
          ...permission,
          atRiskUsd: riskOf({ token, raw, ...permission }, network, held),
        }));
      } catch (err) {
        logError(`[permissions] Reading ${network.name} failed:`, err);
        unread.push(network.name);
        return [];
      }
    })
  );
  if (unread.length === NETWORKS.length) throw new Error("No network could be read");
  return {
    permissions: all.flat().sort(byConcern),
    since: days.sort().at(-1) ?? null,
    unread,
    isExample: false,
  };
}

/** What the demo's own wallet shows: one of each kind to recognize. The coins are its own. */
export function examplePermissions(held: Held[]): Permissions {
  const worth = (symbol: string) => {
    const { contract } = NETWORKS[0].tokens.find((t) => t.symbol === symbol)!;
    const asset = held.find((h) => h.contract === contract);
    return { usd: asset?.valueUsd ?? 0, balance: asset?.balance ?? "0" };
  };
  const base = { network: "Ethereum", chainId: 1, isCollection: false };
  const enj = worth("ENJ");
  const enjHeld = Number(enj.balance) / 1e18;
  return {
    permissions: [
      {
        ...base,
        symbol: "LINK",
        spender: "0xde30000000000000000000000000000000000bad",
        app: null,
        isPerson: true,
        amount: null,
        atRiskUsd: worth("LINK").usd,
      },
      {
        ...base,
        symbol: "USDC",
        spender: "0xe592427a0aece92de3edee1f18e0157c05861564",
        app: "Uniswap",
        isPerson: false,
        amount: null,
        atRiskUsd: worth("USDC").usd,
      },
      {
        ...base,
        symbol: "ENJ",
        spender: "0x111111125421ca6dc452d289314280a0f8842a65",
        app: "1inch",
        isPerson: false,
        amount: 5_000,
        atRiskUsd: enjHeld > 0 ? enj.usd * Math.min(1, 5_000 / enjHeld) : 0,
      },
    ].sort(byConcern),
    since: null,
    unread: [],
    isExample: true,
  };
}
