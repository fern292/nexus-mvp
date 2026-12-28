import { getAddress } from "viem";
import { splitKey } from "@/lib/networks";
import { COIN_PREFIX } from "@/lib/tokens";
import { marketCoins } from "@/lib/market-data";
import { listedLogo } from "@/lib/token-search";

const DAY_SECONDS = 24 * 60 * 60;
const MAX_BYTES = 1_000_000;
// Never SVG: opened by itself, one could run scripts as if it were a page of Nexus.
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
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

export interface Logo {
  type: string;
  bytes: ArrayBuffer;
}

/** A picture from one of the hosts above, or null. */
export async function readLogo(url: string): Promise<Logo | null> {
  if (!isAllowed(url)) return null;
  const res = await fetch(url, {
    next: { revalidate: DAY_SECONDS },
    redirect: "error",
    signal: AbortSignal.timeout(6_000),
  });
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!res.ok || !IMAGE_TYPES.includes(type)) return null;
  if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) return null;
  const bytes = await res.arrayBuffer();
  return bytes.byteLength > MAX_BYTES ? null : { type, bytes };
}

/**
 * The logo of a token that doesn't come with Nexus, or null. Only ever looked up by contract
 * address: a symbol or a name can be borrowed, and a look-alike mustn't get the real one's logo.
 */
export async function findLogo(contract: string): Promise<Logo | null> {
  const key = contract.toLowerCase();
  const place = splitKey(key);
  if (!place && !key.startsWith(COIN_PREFIX)) return null;
  const sources = [
    await listedLogo(key),
    place &&
      `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/${place.network.key}/assets/${getAddress(place.address)}/logo.png`,
    (await marketCoins()).find((c) => c.contract === key)?.image,
  ];
  for (const url of sources) {
    if (!url) continue;
    const logo = await readLogo(url).catch(() => null);
    if (logo) return logo;
  }
  return null;
}
