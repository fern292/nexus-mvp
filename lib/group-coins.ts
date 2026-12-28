/** One holding: a coin in one wallet on one network, or typed into one portfolio. */
interface Holding {
  contract: string;
  decimals: number;
  balance: string;
  valueUsd: number | null;
}

/** All of a coin together. It is described by the place with the most of it, which comes first. */
export type Coin<T> = T & { places: T[] };

const byWorth = (a: Holding, b: Holding) => {
  if (a.valueUsd !== b.valueUsd) return (b.valueUsd ?? -1) - (a.valueUsd ?? -1);
  const [x, y] = [BigInt(a.balance), BigInt(b.balance)];
  return x === y ? 0 : x > y ? -1 : 1;
};

/** Add up what is the same coin, wherever it is kept. Coins stay in the order they came in. */
export function groupCoins<T extends Holding>(holdings: T[]): Coin<T>[] {
  const coins = new Map<string, T[]>();
  for (const holding of holdings) {
    const places = coins.get(holding.contract);
    if (places) places.push(holding);
    else coins.set(holding.contract, [holding]);
  }
  return [...coins.values()].map((places) => {
    places.sort(byWorth);
    // The same coin can have other decimals on another network. The most lose nothing.
    const decimals = Math.max(...places.map((p) => p.decimals));
    const balance = places.reduce(
      (sum, p) => sum + BigInt(p.balance) * BigInt(10) ** BigInt(decimals - p.decimals),
      BigInt(0)
    );
    const values = places.flatMap((p) => p.valueUsd ?? []);
    const valueUsd = values.length > 0 ? values.reduce((a, b) => a + b, 0) : null;
    return { ...places[0], decimals, balance: balance.toString(), valueUsd, places };
  });
}
