import { getAddress } from "viem";
import { splitKey } from "@/lib/networks";
import { fetchPicture, type Picture } from "@/lib/pictures";
import { COIN_PREFIX } from "@/lib/tokens";
import { marketCoins } from "@/lib/market-data";
import { listedLogo } from "@/lib/token-search";

/** What Trust Wallet's collection calls networks that have another name here. */
const FOLDERS: Record<string, string> = { bsc: "smartchain", avax: "avalanchec" };
const DAY_SECONDS = 24 * 60 * 60;
const MAX_BYTES = 1_000_000;
// The token list is somebody else's, so it can't make the server ask just any address.
const HOSTS = [
  "assets.coingecko.com",
  "coin-images.coingecko.com",
  "s2.coinmarketcap.com",
  "raw.githubusercontent.com",
];

function isAllowed(address: string): boolean {
  const url = URL.canParse(address) ? new URL(address) : null;
  return url?.protocol === "https:" && HOSTS.includes(url.hostname);
}

/** A picture from one of the hosts above, or null. */
export const readLogo = async (url: string): Promise<Picture | null> =>
  isAllowed(url) ? fetchPicture(url, MAX_BYTES, { next: { revalidate: DAY_SECONDS } }) : null;

/**
 * The logo of a token that doesn't come with Folioheron, or null. Only ever looked up by contract
 * address: a symbol or a name can be borrowed, and a look-alike mustn't get the real one's logo.
 */
export async function findLogo(contract: string): Promise<Picture | null> {
  const key = contract.toLowerCase();
  const place = splitKey(key);
  if (!place && !key.startsWith(COIN_PREFIX)) return null;
  const sources = [
    await listedLogo(key),
    place &&
      `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/${FOLDERS[place.network.key] ?? place.network.key}/assets/${getAddress(place.address)}/logo.png`,
    (await marketCoins()).find((c) => c.contract === key)?.image,
  ];
  for (const url of sources) {
    if (!url) continue;
    const logo = await readLogo(url).catch(() => null);
    if (logo) return logo;
  }
  return null;
}
