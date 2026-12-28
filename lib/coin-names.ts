import { marketCoins } from "@/lib/market-data";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";
import { listedTokens, tokensElsewhere } from "@/lib/token-search";

export interface NamedCoin {
  contract: string;
  /** CoinGecko's name for it, when it is on the market page. */
  id: string | null;
  symbol: string;
  name: string;
}

/**
 * What coins are called, by the key they are stored under: those of the market page, checked
 * tokens, and whatever this person has or added themselves.
 */
export async function nameCoins(userId: string, contracts: string[]) {
  const wanted = new Set(contracts);
  const names = new Map<string, NamedCoin>();
  if (wanted.size === 0) return names;
  const only = { contract: { in: [...wanted] } };
  const [market, tokens, others, assets, picks] = await Promise.all([
    marketCoins(),
    listedTokens(),
    tokensElsewhere(),
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId }), only] },
      select: { contract: true, symbol: true, name: true },
    }),
    prisma.marketPick.findMany({ where: { userId, ...only } }),
  ]);
  const known = [
    ...market.map(({ contract, id, symbol, name }) => ({ contract, id, symbol, name })),
    ...[...tokens, ...others].map(({ contract, symbol, name }) => ({
      contract,
      id: null,
      symbol,
      name,
    })),
    ...picks.map(({ contract, coinId, symbol, name }) => ({ contract, id: coinId, symbol, name })),
    ...assets.map(({ contract, symbol, name }) => ({
      contract,
      id: null,
      symbol: symbol ?? "",
      name: name || symbol || contract,
    })),
  ];
  for (const coin of known) {
    if (wanted.has(coin.contract) && !names.has(coin.contract)) names.set(coin.contract, coin);
  }
  return names;
}

/**
 * The coin that goes by each symbol. Many coins can share one, and an exchange nearly always
 * means the largest.
 */
export async function coinsBySymbol(): Promise<Map<string, NamedCoin>> {
  const market = (await marketCoins())
    .filter((c) => c.isTop)
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
  const bySymbol = new Map<string, NamedCoin>();
  const add = (contract: string, id: string | null, symbol: string, name: string) => {
    const key = symbol.toUpperCase();
    if (!bySymbol.has(key)) bySymbol.set(key, { contract, id, symbol, name });
  };
  for (const { contract, id, symbol, name } of market) add(contract, id, symbol, name);
  for (const { contract, symbol, name } of await listedTokens()) add(contract, null, symbol, name);
  return bySymbol;
}
