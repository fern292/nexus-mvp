import { parseAbi } from "viem";
import { ApiError } from "@/lib/api";
import { readBitcoinRate } from "@/lib/bitcoin-network";
import { client } from "@/lib/chain";
import { byCost, type NetworkFee, type NetworkFees } from "@/lib/fee-list";
import { logError } from "@/lib/log";
import { claim, marketCoins, save } from "@/lib/market-data";
import { BITCOIN, type Network, NETWORKS, SOLANA } from "@/lib/networks";
import { prisma } from "@/lib/prisma";

const KEY = "network-fees";
const FRESH_MS = 2 * 60 * 1000;
/** A fee older than this says nothing about now. */
const USELESS_MS = 60 * 60 * 1000;

/** What sending the network's own coin takes on every network like Ethereum. */
const SEND_GAS = 21_000;
/** What sending a token such as USDC takes at most, for one that isn't built in an unusual way. */
const SEND_TOKEN_GAS = 65_000;
/** From one address to another, with what is left going back. In the units Bitcoin charges by. */
const BITCOIN_SIZE = 141;
/** Solana's own fee for one signature. It is part of its rules, and doesn't change with demand. */
const SOLANA_FEE = 0.000005;
const BLOCKS = 20;

/** Base and Optimism also charge for writing the transaction down on Ethereum. */
const ORACLE = "0x420000000000000000000000000000000000000F";
const ORACLE_ABI = parseAbi(["function getL1FeeUpperBound(uint256 size) view returns (uint256)"]);
const WITH_ORACLE = ["base", "optimism"];
const SEND_BYTES = 110;
const SEND_TOKEN_BYTES = 180;
/** Arbitrum counts that as more gas instead. */
const WITH_MORE_GAS = "arbitrum";
/** Nobody has the key of either, and both take what they are sent. */
const FROM = "0x000000000000000000000000000000000000dEaD";
const TO = "0x0000000000000000000000000000000000000001";

/** In the network's own coin. */
interface Cost {
  coin: number;
  token: number | null;
  readAt: number;
}
type Costs = Record<string, Cost>;

async function readCost(network: Network): Promise<Omit<Cost, "readAt">> {
  const rpc = client(network);
  const onEthereum = (size: number) =>
    WITH_ORACLE.includes(network.key)
      ? rpc.readContract({
          address: ORACLE,
          abi: ORACLE_ABI,
          functionName: "getL1FeeUpperBound",
          args: [BigInt(size)],
        })
      : BigInt(0);
  const [history, sendGas, coinExtra, tokenExtra] = await Promise.all([
    rpc.getFeeHistory({ blockCount: BLOCKS, rewardPercentiles: [50] }),
    network.key === WITH_MORE_GAS
      ? rpc.estimateGas({ account: FROM, to: TO, value: BigInt(0) }).then(Number)
      : SEND_GAS,
    onEthereum(SEND_BYTES),
    onEthereum(SEND_TOKEN_BYTES),
  ]);
  // The last one is for the block that comes next.
  const base = Number(history.baseFeePerGas.at(-1) ?? 0);
  const tips = (history.reward ?? []).map(([tip]) => Number(tip)).sort((a, b) => a - b);
  const each = base + (tips[Math.floor(tips.length / 2)] ?? 0);
  if (!(each > 0)) throw new Error(`${network.name} named no fee`);
  const extraGas = sendGas - SEND_GAS;
  return {
    coin: (each * sendGas + Number(coinExtra)) / 1e18,
    token: (each * (SEND_TOKEN_GAS + extraGas) + Number(tokenExtra)) / 1e18,
  };
}

const PLACES = [
  ...NETWORKS.map((network) => ({
    name: network.name,
    native: network.native,
    hasTokens: true,
    read: () => readCost(network),
  })),
  {
    name: BITCOIN.name,
    native: BITCOIN.native,
    hasTokens: false,
    read: async () => ({ coin: (BITCOIN_SIZE * (await readBitcoinRate())) / 1e8, token: null }),
  },
  {
    name: SOLANA.name,
    native: SOLANA.native,
    hasTokens: true,
    read: async () => ({ coin: SOLANA_FEE, token: SOLANA_FEE }),
  },
];

/** Ask every network. One that doesn't answer keeps what it said before. */
async function readCosts(before: Costs): Promise<Costs> {
  const readAt = Date.now();
  const read = await Promise.all(
    PLACES.map(async (place): Promise<[string, Cost | undefined]> => {
      try {
        return [place.name, { ...(await place.read()), readAt }];
      } catch (err) {
        logError(`[network fees] ${place.name} failed:`, err);
        return [place.name, before[place.name]];
      }
    })
  );
  return Object.fromEntries(read.filter((r): r is [string, Cost] => r[1] !== undefined));
}

async function present(costs: Costs, fetchedAt: number): Promise<NetworkFees> {
  const coins = new Map((await marketCoins()).map((c) => [c.contract, c]));
  const data = PLACES.map(({ name, native, hasTokens }): NetworkFee => {
    const cost = costs[name];
    const isUseful = cost && Date.now() - cost.readAt < USELESS_MS;
    const coin = coins.get(native.contract);
    return {
      name,
      symbol: native.symbol,
      contract: native.contract,
      coinId: coin?.id ?? null,
      coin: isUseful ? cost.coin : null,
      token: isUseful ? cost.token : null,
      hasTokens,
      price: coin?.price ?? null,
    };
  });
  return { data: data.sort(byCost), fetchedAt };
}

async function readStored() {
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  if (!row?.data || !row.fetchedAt) return null;
  return { costs: row.data as unknown as Costs, fetchedAt: row.fetchedAt.getTime() };
}

/** What was read last, for a page that shouldn't wait. */
export async function storedFees(): Promise<NetworkFees | null> {
  const stored = await readStored();
  return stored && present(stored.costs, stored.fetchedAt);
}

/** What sending costs right now, at most two minutes old while the networks answer. */
export async function listFees(): Promise<NetworkFees> {
  let stored = await readStored();
  if (stored && Date.now() - stored.fetchedAt < FRESH_MS) {
    return present(stored.costs, stored.fetchedAt);
  }
  if (await claim(KEY)) {
    const costs = await readCosts(stored?.costs ?? {});
    await save(KEY, costs);
    return present(costs, Date.now());
  }
  // Someone else is asking for the first time.
  for (let i = 0; !stored && i < 30; i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    stored = await readStored();
  }
  if (stored) return present(stored.costs, stored.fetchedAt);
  throw new ApiError(502, "The fees can't be read just now. Try again in a minute.");
}
