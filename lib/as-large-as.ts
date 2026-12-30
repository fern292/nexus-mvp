import { ASKED_COINS } from "@/lib/had-bought";

/** "What if this coin was as large as that one?", for any two coins. */
export const AS_LARGE_AS = "/market/as-large-as";
export const LARGEST_COIN = "bitcoin";

/** The questions search engines get, and that the page goes on with. */
export const ASKED_SMALLER = ASKED_COINS.filter(({ id }) => id !== LARGEST_COIN);

/** Such as /market/as-large-as/bitcoin/solana: Solana, as large as Bitcoin. */
export const largeAsPath = (coin: string, large = LARGEST_COIN) =>
  `${AS_LARGE_AS}/${encodeURIComponent(large)}/${encodeURIComponent(coin)}`;

interface Sized {
  price: number | null;
  marketCap: number | null;
}

/**
 * What one of a coin would cost if all of them together were worth as much as another coin, with as
 * many of them around as now. Null when nobody knows how large one of the two is.
 */
export function asLargeAs(
  coin: Sized,
  large: Pick<Sized, "marketCap">
): { price: number; times: number } | null {
  if (!coin.price || !coin.marketCap || !large.marketCap) return null;
  const times = large.marketCap / coin.marketCap;
  return { price: coin.price * times, times };
}
