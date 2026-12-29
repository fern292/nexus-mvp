import { askAlchemy, PATIENCE_MS } from "@/lib/ask-alchemy";
import { alchemyUrl, cleanLabel } from "@/lib/chain";
import { logError } from "@/lib/log";
import { NETWORKS, type Network } from "@/lib/networks";
import { nftPicture } from "@/lib/pictures";

/** A picture, ticket or other single thing in a wallet, and not an amount of a coin. */
export interface Nft {
  id: string;
  name: string;
  collection: string;
  network: string;
  /** Some exist many times over, and a wallet can have several. */
  amount: number;
  /** Where Folioheron serves its picture, or null when it has none that can be shown. */
  picture: string | null;
  /** Its page on OpenSea. Null for the demo's own. */
  link: string | null;
}

export interface Nfts {
  nfts: Nft[];
  /** There are more than Folioheron reads. */
  hasMore: boolean;
  /** Networks that couldn't be read just now. */
  unread: string[];
  /** Made up, for the demo. */
  isExample: boolean;
}

interface Owned {
  contract?: {
    address?: string;
    name?: string | null;
    isSpam?: boolean | null;
    openSeaMetadata?: { collectionName?: string | null } | null;
  };
  tokenId?: string;
  name?: string | null;
  balance?: string;
  image?: { thumbnailUrl?: string | null; pngUrl?: string | null } | null;
}
interface Answer {
  ownedNfts?: Owned[];
  pageKey?: string | null;
}

const MAX_PAGES = 4;
const ENOUGH = 100;
/** What junk says to lead people to a website that empties their wallet. */
const BAIT = /https?:|www\.|\b(claim|airdrop|reward|voucher|visit)s?\b/i;
const OPENSEA: Record<string, string> = { polygon: "matic", avax: "avalanche" };

function toNft(network: Network, owned: Owned): Nft | null {
  const { contract, tokenId, image } = owned;
  if (!contract?.address || !tokenId || contract.isSpam) return null;
  const collection = cleanLabel(contract.openSeaMetadata?.collectionName || contract.name || "");
  const name = cleanLabel(owned.name || "") || `#${tokenId.slice(0, 12)}`;
  if (BAIT.test(owned.name ?? "") || BAIT.test(collection)) return null;
  const place = `${contract.address.toLowerCase()}/${encodeURIComponent(tokenId)}`;
  return {
    id: `${network.key}/${place}`,
    name,
    collection,
    network: network.name,
    amount: Number(owned.balance) || 1,
    picture: nftPicture(image?.thumbnailUrl) ?? nftPicture(image?.pngUrl),
    link: `https://opensea.io/assets/${OPENSEA[network.key] ?? network.key}/${place}`,
  };
}

async function askPage(network: Network, owner: string, until: number, pageKey?: string | null) {
  // The same key as for everything else there, at another address.
  const base = alchemyUrl(network)!.replace(".g.alchemy.com/v2/", ".g.alchemy.com/nft/v3/");
  const ask = (skipsJunk: boolean) => {
    const query = new URLSearchParams({
      owner,
      withMetadata: "true",
      orderBy: "transferTime",
      pageSize: "100",
      ...(skipsJunk ? { "excludeFilters[]": "SPAM" } : {}),
      ...(pageKey ? { pageKey } : {}),
    });
    return askAlchemy(`${base}/getNFTsForOwner?${query}`, {}, until);
  };
  let res = await ask(true);
  // Not every plan of Alchemy may leave junk out. It is marked as such, so it goes here then.
  if (res.status === 400 || res.status === 403) res = await ask(false);
  if (!res.ok) throw new Error(`Alchemy answered HTTP ${res.status}`);
  return (await res.json()) as Answer;
}

async function readNetwork(network: Network, owner: string) {
  const nfts: Nft[] = [];
  let pageKey: string | null | undefined;
  const until = Date.now() + PATIENCE_MS;
  for (let page = 0; page < MAX_PAGES && nfts.length < ENOUGH; page++) {
    const answer = await askPage(network, owner, until, pageKey);
    nfts.push(...(answer.ownedNfts ?? []).flatMap((owned) => toNft(network, owned) ?? []));
    pageKey = answer.pageKey;
    if (!pageKey) break;
  }
  return { nfts, hasMore: Boolean(pageKey) };
}

/** What a wallet has on every network, the newest of each first. Nothing is saved. */
export async function readNfts(owner: string): Promise<Nfts> {
  const answers = await Promise.allSettled(NETWORKS.map((n) => readNetwork(n, owner)));
  const result: Nfts = { nfts: [], hasMore: false, unread: [], isExample: false };
  let failure: unknown;
  answers.forEach((answer, i) => {
    if (answer.status === "rejected") {
      failure = answer.reason;
      logError(`[nfts] ${NETWORKS[i].name} failed:`, failure);
      result.unread.push(NETWORKS[i].name);
      return;
    }
    result.nfts.push(...answer.value.nfts);
    result.hasMore ||= answer.value.hasMore;
  });
  if (result.unread.length === NETWORKS.length) throw failure;
  return result;
}

/** For the demo, with pictures drawn for it. */
export const exampleNfts = (): Nfts => ({
  nfts: [
    ["Paper Boat #12", "Paper Boats", "Ethereum", 1, "boat"],
    ["Night Mountains", "Quiet Places", "Ethereum", 1, "mountains"],
    ["Summer Concert 2026", "Tickets", "Base", 2, "ticket"],
    ["Sleepy Cat #7", "Sleepy Cats", "Polygon", 1, "cat"],
  ].map(([name, collection, network, amount, picture]) => ({
    id: String(picture),
    name: String(name),
    collection: String(collection),
    network: String(network),
    amount: Number(amount),
    picture: `/nfts/${picture}.svg`,
    link: null,
  })),
  hasMore: false,
  unread: [],
  isExample: true,
});
