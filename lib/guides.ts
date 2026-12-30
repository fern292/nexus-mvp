import { en } from "@/lib/guides/en";
import { es } from "@/lib/guides/es";
import { fr } from "@/lib/guides/fr";
import { pt } from "@/lib/guides/pt";
import type { Language } from "@/lib/language";

/** The short guides in plain words, in the order they are listed. The id is also the address. */
export const GUIDES = [
  "what-is-bitcoin",
  "what-is-a-stablecoin",
  "what-is-a-crypto-wallet",
  "what-is-market-cap",
  "what-are-network-fees",
  "how-to-spot-a-crypto-scam",
  "how-crypto-taxes-work",
  "what-is-staking",
  "how-to-read-a-price-chart",
] as const;
export type GuideId = (typeof GUIDES)[number];

export interface GuideText {
  title: string;
  /** The answer in a sentence or two, also shown by search engines and shared links. */
  short: string;
  /** Each with its heading first, then its paragraphs. */
  parts: Array<[heading: string, ...text: string[]]>;
}
export type GuideTexts = Record<GuideId, GuideText>;

const TEXTS: Record<Language, GuideTexts> = { en, es, pt, fr };

/** Every guide in one language. Only the server reads this, so nobody loads the other languages. */
export const guidesIn = (language: Language) => TEXTS[language];

export const isGuide = (id: string): id is GuideId => (GUIDES as readonly string[]).includes(id);
