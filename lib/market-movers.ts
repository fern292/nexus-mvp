import type { MarketCoin } from "@/lib/client-api";

/** Coins that hardly trade can jump thousands of percent on one small sale. */
export const MIN_VOLUME_USD = 1_000_000;

/** The coins that rose and fell the most in 24 hours, the largest move first. */
export function findMovers(coins: MarketCoin[], count: number) {
  const moved = coins
    .filter((c) => c.change24h !== null && (c.volume24h ?? 0) >= MIN_VOLUME_USD)
    .sort((a, b) => b.change24h! - a.change24h!);
  return {
    gainers: moved.filter((c) => c.change24h! > 0).slice(0, count),
    losers: moved
      .filter((c) => c.change24h! < 0)
      .slice(-count)
      .reverse(),
  };
}

/** The word people use for each stretch of the fear and greed index. */
export function describeMood(value: number): string {
  if (value < 25) return "Extreme fear";
  if (value < 45) return "Fear";
  if (value <= 55) return "Neutral";
  if (value <= 75) return "Greed";
  return "Extreme greed";
}
