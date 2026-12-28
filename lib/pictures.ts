// Never SVG: opened by itself, one could run scripts as if it were a page of Folioheron.
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];

export interface Picture {
  type: string;
  bytes: ArrayBuffer;
}

/** A picture of at most so many bytes, or null. Whoever calls this checks the address first. */
export async function fetchPicture(
  url: string,
  maxBytes: number,
  options: RequestInit = {}
): Promise<Picture | null> {
  const res = await fetch(url, {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(6_000),
  });
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!res.ok || !IMAGE_TYPES.includes(type)) return null;
  if (Number(res.headers.get("content-length") ?? 0) > maxBytes) return null;
  const bytes = await res.arrayBuffer();
  return bytes.byteLength > maxBytes ? null : { type, bytes };
}

/** Where Alchemy keeps its copies of NFT pictures. Nothing else is fetched for anyone. */
const NFT_PLACES = [
  /^https:\/\/res\.cloudinary\.com\/alchemyapi\/image\/upload\/[\w-]+\/[\w-]+\/[\w-]+$/,
  /^https:\/\/nft2?-cdn\.alchemy\.com\/(cdn-cgi\/image\/[\w=,-]+\/)?[\w-]+\/[\w-]+$/,
];
const MAX_NFT_BYTES = 3_000_000;

const isNftPicture = (url: string) => NFT_PLACES.some((place) => place.test(url));

/** The address at which Folioheron passes a picture on, so that browsers only ever ask Folioheron. */
export const nftPicture = (url: string | null | undefined): string | null =>
  url && isNftPicture(url) ? `/api/nfts/picture?of=${encodeURIComponent(url)}` : null;

export const readNftPicture = async (url: string): Promise<Picture | null> =>
  isNftPicture(url) ? fetchPicture(url, MAX_NFT_BYTES, { cache: "no-store" }) : null;
