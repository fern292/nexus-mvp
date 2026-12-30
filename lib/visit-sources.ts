import { HOW_BUMPY } from "@/lib/bumps";
import { AS_LARGE_AS } from "@/lib/as-large-as";
import { BUYING_REGULARLY } from "@/lib/buying-regularly";
import { CONVERTER } from "@/lib/convert";
import { HAD_BOUGHT } from "@/lib/had-bought";

/** Tools whose address changes with every coin someone picks, on what is still one page. */
const TOOLS = [CONVERTER, HAD_BOUGHT, BUYING_REGULARLY, AS_LARGE_AS, HOW_BUMPY];

/** What a page is counted as in the browser: such a tool as one page, everything else as it is. */
export const pageOf = (path: string) => TOOLS.find((tool) => path.startsWith(`${tool}/`)) ?? path;

/**
 * The websites a visit can be counted under. The browser looks the name up itself, so the address
 * someone came from never leaves it. A site that isn't here is only "another website": its name could
 * say something about who came, and anyone could make up names to be read by the owner.
 */
const SITES: Array<[name: string, hosts: RegExp]> = [
  // Before Google, whose name is in their addresses too.
  ["Gmail", /^(mail\.google\.com|com\.google\.android\.gm)$/],
  ["Gemini", /^gemini\.google\.com$/],
  [
    "Google",
    /^((.+\.)?google(\.[a-z]{2,3}){1,2}|com\.google\.android\.(googlequicksearchbox|.*search.*))$/,
  ],
  ["Bing", /^(.+\.)?bing\.com$/],
  ["DuckDuckGo", /^(.+\.)?duckduckgo\.com$/],
  ["Yahoo", /^(.+\.)?yahoo\.(com|co\.[a-z]{2})$/],
  ["Brave Search", /^search\.brave\.com$/],
  ["Ecosia", /^(.+\.)?ecosia\.org$/],
  ["Yandex", /^(.+\.)?yandex\.[a-z.]+$/],
  ["Baidu", /^(.+\.)?baidu\.com$/],
  ["ChatGPT", /^(.+\.)?(chatgpt|openai)\.com$/],
  ["Claude", /^(.+\.)?claude\.ai$/],
  ["Perplexity", /^(.+\.)?perplexity\.ai$/],
  ["Copilot", /^copilot\.microsoft\.com$/],
  ["Facebook", /^((.+\.)?(facebook|messenger)\.com|fb\.me|com\.facebook\..+)$/],
  ["Instagram", /^((.+\.)?instagram\.com|com\.instagram\..+)$/],
  ["Threads", /^(.+\.)?threads\.(net|com)$/],
  ["WhatsApp", /^((.+\.)?whatsapp\.com|wa\.me|com\.whatsapp(\..+)?)$/],
  ["X", /^((.+\.)?(x|twitter)\.com|t\.co|com\.twitter\..+)$/],
  ["Telegram", /^((.+\.)?telegram\.(org|me)|t\.me|org\.telegram\..+)$/],
  ["Reddit", /^((.+\.)?reddit\.com|com\.reddit\..+)$/],
  ["YouTube", /^((.+\.)?youtube\.com|youtu\.be|com\.google\.android\.youtube)$/],
  ["TikTok", /^(.+\.)?tiktok\.com$/],
  ["LinkedIn", /^((.+\.)?linkedin\.com|lnkd\.in|com\.linkedin\..+)$/],
  ["Discord", /^((.+\.)?discord\.com|com\.discord)$/],
  ["Pinterest", /^(.+\.)?pinterest\.[a-z.]+$/],
  ["Bluesky", /^((.+\.)?bsky\.app|go\.bsky\.app)$/],
  ["GitHub", /^(.+\.)?github\.com$/],
  ["Product Hunt", /^(.+\.)?producthunt\.com$/],
  ["Outlook", /^outlook\.(live|office|office365)\.com$/],
  ["CoinGecko", /^(.+\.)?coingecko\.com$/],
  ["CoinMarketCap", /^(.+\.)?coinmarketcap\.com$/],
];

/** Typed in, a bookmark, or an app that doesn't say. */
export const NO_SOURCE = "Unknown";
export const OTHER_SOURCE = "Another website";
/** Only from our own share button, as a mail has no website it comes from. */
const EMAIL = "Email";
/** The box with a price that someone put on their own website. See lib/draw-price-box.ts. */
export const PRICE_BOX_SOURCE = "Price box";

export const SOURCES = new Set([
  ...SITES.map(([name]) => name),
  EMAIL,
  PRICE_BOX_SOURCE,
  NO_SOURCE,
  OTHER_SOURCE,
]);

/** What a link made by the share button ends with, such as `via=whatsapp`. Apps often don't say. */
export const VIA = "via";
export const viaOf = (name: string) => name.toLowerCase();

/** Where a visit came from, by the page before this one and the address that was opened. */
export function sourceOf(referrer: string, search: string): string {
  const via = new URLSearchParams(search).get(VIA);
  const shared = via && [...SOURCES].find((name) => viaOf(name) === via);
  if (shared) return shared;
  if (!referrer) return NO_SOURCE;
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return NO_SOURCE;
  }
  return SITES.find(([, hosts]) => hosts.test(host))?.[0] ?? OTHER_SOURCE;
}
