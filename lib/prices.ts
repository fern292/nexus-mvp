import { demoPrices } from "@/lib/demo";
import { NATIVE } from "@/lib/tokens";

export interface Price {
  usd: number;
  /** Percent, so -3.2 means down 3.2% in 24 hours. Null when unknown. */
  change24h: number | null;
}

/** Keyed the way Asset.contract stores tokens: an address, "native", or a coin's price id. */
export type PriceMap = Map<string, Price>;

const BATCH_SIZE = 50;
const MIN_CONFIDENCE = 0.5;
const MAX_AGE_SECONDS = 24 * 60 * 60;

// DefiLlama's public price API: no key, looks tokens up by contract address.
const baseUrl = () => process.env.PRICE_API_URL || "https://coins.llama.fi";

const toCoin = (contract: string) =>
  contract === NATIVE
    ? "coingecko:ethereum"
    : contract.startsWith("coingecko:")
      ? contract
      : `ethereum:${contract.toLowerCase()}`;

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`Price API answered HTTP ${res.status}`);
  return (await res.json()) as T;
}

interface CurrentResponse {
  coins: Record<string, { price: number; confidence?: number; timestamp?: number }>;
}

/**
 * Current prices for Ethereum mainnet tokens. Tokens without a trustworthy price are left out.
 * Throws when the price service cannot be reached, so callers can keep the prices they have.
 */
export async function getPrices(contracts: string[]): Promise<PriceMap> {
  const unique = Array.from(new Set(contracts.map((c) => c.toLowerCase())));
  const batches: string[][] = [];
  for (let i = 0; i < unique.length; i += BATCH_SIZE) batches.push(unique.slice(i, i + BATCH_SIZE));

  const prices: PriceMap = new Map();
  const now = Date.now() / 1000;

  await Promise.all(
    batches.map(async (batch) => {
      const coins = batch.map(toCoin).join(",");
      const [current, change] = await Promise.all([
        getJson<CurrentResponse>(`/prices/current/${coins}`),
        // The 24h change is nice to have; the price is not worth losing over it.
        getJson<{ coins: Record<string, number> }>(`/percentage/${coins}?period=1d`).catch(
          () => ({ coins: {} }) as { coins: Record<string, number> }
        ),
      ]);

      for (const contract of batch) {
        const quote = current.coins[toCoin(contract)];
        if (!quote || !Number.isFinite(quote.price) || quote.price <= 0) continue;
        if ((quote.confidence ?? 1) < MIN_CONFIDENCE) continue;
        if (quote.timestamp && now - quote.timestamp > MAX_AGE_SECONDS) continue;
        const pct = change.coins[toCoin(contract)];
        prices.set(contract, {
          usd: quote.price,
          change24h: typeof pct === "number" && Number.isFinite(pct) ? pct : null,
        });
      }
    })
  );

  return prices;
}

/** Sample prices for demo accounts, live ones for everyone else. */
export function fetchPrices(contracts: string[], isDemo: boolean): Promise<PriceMap> {
  return isDemo ? Promise.resolve(demoPrices(contracts)) : getPrices(contracts);
}
