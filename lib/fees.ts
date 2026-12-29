import { askMany } from "@/lib/ask-many";
import { readCoinFees } from "@/lib/coin-history";
import { placeOf } from "@/lib/coin-wallets";
import { logError } from "@/lib/log";
import { NETWORKS, type Network } from "@/lib/networks";
import { getDailyPrices } from "@/lib/prices";
import { listTransfers } from "@/lib/wallet-history";

/** What a wallet paid on one network in one month. */
export interface MonthlyFee {
  /** As in 2026-03. */
  month: string;
  network: string;
  usd: number;
  /** How many transactions that was for. */
  count: number;
}

export interface Fees {
  fees: MonthlyFee[];
  /** The first day that was looked at everywhere, when the wallet did more than Folioheron reads. */
  since: string | null;
  /** Networks that couldn't be read just now. */
  unread: string[];
  /** Made up, for the demo. */
  isExample: boolean;
}

interface Receipt {
  from: string;
  gasUsed: string;
  /** Missing on Optimism before June 2023, where nearly all of the fee was `l1Fee`. */
  effectiveGasPrice?: string;
  /** What Base and Optimism add for writing it down on Ethereum. */
  l1Fee?: string;
}

const TIME_TO_READ_MS = 40_000;
const MAX_TRANSACTIONS = 1_000;

/** In the network's own coin. */
export const feeOf = ({ gasUsed, effectiveGasPrice, l1Fee }: Receipt) =>
  Number(BigInt(gasUsed) * BigInt(effectiveGasPrice ?? 0) + BigInt(l1Fee ?? 0)) / 1e18;

/** What the coin cost on that day, or on the last one before it that somebody recorded. */
function priceOn(prices: Map<string, number>, days: string[], day: string): number {
  const known = prices.get(day);
  if (known !== undefined) return known;
  const before = days.filter((d) => d < day).at(-1) ?? days[0];
  return prices.get(before)!;
}

/** Fees in a network's own coin, added up by month at what that coin cost on each day. */
async function addUpByMonth(
  paid: Array<{ day: string; amount: number }>,
  { name, native }: Pick<Network, "name" | "native">
): Promise<MonthlyFee[]> {
  const prices = await getDailyPrices(native.contract, [...new Set(paid.map((p) => p.day))]);
  const priced = [...prices.keys()].sort();
  if (paid.length > 0 && priced.length === 0) throw new Error("No prices for the fees");
  const months = new Map<string, MonthlyFee>();
  for (const { day, amount } of paid) {
    const month = day.slice(0, 7);
    const fee = months.get(month) ?? { month, network: name, usd: 0, count: 0 };
    fee.usd += amount * priceOn(prices, priced, day);
    fee.count++;
    months.set(month, fee);
  }
  return [...months.values()];
}

async function readNetwork(owner: string, network: Network, until: number) {
  const { found, hasMore } = await listTransfers(
    network,
    "fromAddress",
    owner,
    { category: ["external"], excludeZeroValue: false },
    undefined,
    until
  );
  if (found.length === 0) return { fees: [], since: null };
  const days = new Map(found.map((t) => [t.hash, t.metadata.blockTimestamp.slice(0, 10)]));
  const hashes = [...days.keys()];
  const asked = hashes.slice(0, MAX_TRANSACTIONS);
  const { answers, error } = await askMany<Receipt | null>(
    network,
    "eth_getTransactionReceipt",
    asked.map((hash) => [hash]),
    until
  );
  // The newest come first, so what was read before time was up is still worth showing.
  if (answers.length === 0) throw error ?? new Error(`${network.name} took too long`);

  const paid = answers.flatMap((receipt, i) =>
    receipt?.from.toLowerCase() === owner
      ? [{ day: days.get(asked[i])!, amount: feeOf(receipt) }]
      : []
  );
  const isCut = hasMore || answers.length < hashes.length;
  return {
    fees: await addUpByMonth(paid, network),
    since: isCut ? days.get(asked[answers.length - 1])! : null,
  };
}

/** What a wallet paid in network fees. Nothing is saved. Throws when no network answers. */
export async function readFees(owner: string): Promise<Fees> {
  const place = placeOf(owner);
  if (place) {
    const { paid, since } = await readCoinFees(owner, place);
    return { fees: await addUpByMonth(paid, place), since, unread: [], isExample: false };
  }
  const until = Date.now() + TIME_TO_READ_MS;
  const unread: string[] = [];
  const days: string[] = [];
  const all = await Promise.all(
    NETWORKS.map(async (network) => {
      try {
        const { fees, since } = await readNetwork(owner, network, until);
        if (since) days.push(since);
        return fees;
      } catch (err) {
        logError(`[fees] Reading ${network.name} failed:`, err);
        unread.push(network.name);
        return [];
      }
    })
  );
  if (unread.length === NETWORKS.length) throw new Error("No network could be read");
  return { fees: all.flat(), since: days.sort().at(-1) ?? null, unread, isExample: false };
}

/** For the demo: a year in which most of the wallet's moves went to a cheaper network. */
export function exampleFees(now = new Date()): Fees {
  const months = [
    [18.4, 4, 0, 0],
    [9.75, 2, 0, 0],
    [31.2, 6, 0.04, 2],
    [6.1, 1, 0.09, 5],
    [0, 0, 0.12, 7],
    [12.35, 2, 0.08, 4],
  ];
  const fees = months.flatMap(([ethereum, ethereumCount, base, baseCount], i): MonthlyFee[] => {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - i) * 2, 1));
    const month = start.toISOString().slice(0, 7);
    return [
      { month, network: "Ethereum", usd: ethereum, count: ethereumCount },
      { month, network: "Base", usd: base, count: baseCount },
    ].filter((fee) => fee.count > 0);
  });
  return { fees, since: null, unread: [], isExample: true };
}
