import { ApiError } from "@/lib/api-error";
import { logError } from "@/lib/log";
import { claim, save } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { STAKED_COINS, type StakedCoin, type StakingAnswer, type StakingRate } from "@/lib/staking";

const KEY = "staking";
const FRESH_MS = 24 * 60 * 60_000;
/** After this long the rates say too little about today. */
const USABLE_MS = 14 * FRESH_MS;

const baseUrl = () => process.env.STAKING_API_URL || "https://yields.llama.fi";

/**
 * Large services that stake a coin for others, by what DefiLlama calls them and their token. The
 * name of the token matters: lending markets list the same service with what lending earns.
 */
const SERVICES: Record<StakedCoin, [project: string, symbol: string, name: string][]> = {
  ethereum: [
    ["lido", "STETH", "Lido"],
    ["binance-staked-eth", "WBETH", "Binance"],
    ["coinbase-wrapped-staked-eth", "CBETH", "Coinbase"],
    ["rocket-pool", "RETH", "Rocket Pool"],
    ["stakewise-v3", "OSETH", "StakeWise"],
  ],
  binancecoin: [["lista-liquid-staking", "SLISBNB", "Lista"]],
  solana: [
    ["jito-liquid-staking", "JITOSOL", "Jito"],
    ["binance-staked-sol", "BNSOL", "Binance"],
    ["jupiter-staked-sol", "JUPSOL", "Jupiter"],
    ["marinade-liquid-staking", "MSOL", "Marinade"],
    ["drift-staked-sol", "DSOL", "Drift"],
  ],
  tron: [["justlend-strx", "STRX", "JustLend"]],
  hyperliquid: [
    ["kinetiq-khype", "KHYPE", "Kinetiq"],
    ["sthype", "STHYPE", "stHYPE"],
  ],
  "avalanche-2": [["benqi-staked-avax", "SAVAX", "BENQI"]],
};

interface Pool {
  project: string;
  symbol: string;
  tvlUsd: number;
  apyMean30d: number | null;
}

function middle(sorted: number[]) {
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

/** The rate of each coin, from a list with everything that earns something anywhere. */
export function pickRates(pools: Pool[]): StakingRate[] {
  return STAKED_COINS.flatMap(({ id }) => {
    const found = SERVICES[id].flatMap(([project, symbol, name]) => {
      // A service is listed once for each network its token is on. The largest is the real one.
      const [pool] = pools
        .filter((p) => p.project === project && p.symbol?.toUpperCase() === symbol)
        .sort((a, b) => b.tvlUsd - a.tvlUsd);
      const rate = pool?.apyMean30d;
      return typeof rate === "number" && rate > 0 && rate < 100 ? [{ name, rate }] : [];
    });
    if (found.length === 0) return [];
    const sorted = found.map((f) => f.rate).sort((a, b) => a - b);
    return {
      coin: id,
      rate: middle(sorted),
      low: sorted[0],
      high: sorted.at(-1)!,
      services: found.map((f) => f.name),
    };
  });
}

async function fetchRates(): Promise<StakingRate[]> {
  // The whole list is over 10 MB, too large for the cache of Next.js. Only the rates are kept.
  const res = await fetch(`${baseUrl()}/pools`, {
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`The staking service answered HTTP ${res.status}`);
  const rates = pickRates((await res.json()).data ?? []);
  if (rates.length === 0) throw new Error("The staking service sent no rates");
  return rates;
}

/** What was read last, for a page that shouldn't wait. */
export async function storedStaking(): Promise<StakingAnswer | null> {
  const row = await prisma.marketData.findUnique({ where: { key: KEY } });
  if (!row?.data || !row.fetchedAt) return null;
  const at = row.fetchedAt.getTime();
  if (Date.now() - at > USABLE_MS) return null;
  return { at, rates: row.data as unknown as StakingRate[] };
}

/** What staking earns on each coin. Read once a day, by whoever looks first. */
export async function readStaking(): Promise<StakingAnswer> {
  let kept = await storedStaking();
  if (kept && Date.now() - kept.at < FRESH_MS) return kept;
  if (await claim(KEY)) {
    try {
      const rates = await fetchRates();
      await save(KEY, rates);
      return { at: Date.now(), rates };
    } catch (err) {
      logError("[staking] Rates failed:", err);
    }
  } else {
    // Someone else is asking for the first time.
    for (let i = 0; !kept && i < 40; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      kept = await storedStaking();
    }
  }
  if (kept) return kept;
  throw new ApiError(
    502,
    "Today's staking rates can't be read just now. You can type one yourself."
  );
}
