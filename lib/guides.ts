import { en } from "@/lib/guides/en";
import { es } from "@/lib/guides/es";
import { fr } from "@/lib/guides/fr";
import { pt } from "@/lib/guides/pt";
import { en as enTaxes } from "@/lib/guides/taxes/en";
import { es as esTaxes } from "@/lib/guides/taxes/es";
import { fr as frTaxes } from "@/lib/guides/taxes/fr";
import { pt as ptTaxes } from "@/lib/guides/taxes/pt";
import { type TaxGuideId, TAX_GUIDES } from "@/lib/guides/tax-guides";
import type { Language } from "@/lib/language";

/** The short guides in plain words, in the order they are listed. The id is also the address. */
export const GENERAL_GUIDES = [
  "what-is-bitcoin",
  "what-is-a-stablecoin",
  "what-is-a-crypto-wallet",
  "what-is-market-cap",
  "what-are-network-fees",
  "how-to-spot-a-crypto-scam",
  "how-crypto-taxes-work",
  "what-is-staking",
  "how-to-read-a-price-chart",
  "what-happens-to-my-coins-if-i-die",
] as const;
type GeneralId = (typeof GENERAL_GUIDES)[number];
export type GuideId = GeneralId | TaxGuideId;
export const GUIDES: GuideId[] = [...GENERAL_GUIDES, ...TAX_GUIDES];

export interface GuideText {
  title: string;
  /** The answer in a sentence or two, also shown by search engines and shared links. */
  short: string;
  /** Each with its heading first, then its paragraphs. */
  parts: Array<[heading: string, ...text: string[]]>;
}
/** What the file of each language has. Those about one country are in a file of their own. */
export type GuideTexts = Record<GeneralId, GuideText>;

const TEXTS: Record<Language, Record<GuideId, GuideText>> = {
  en: { ...en, ...enTaxes },
  es: { ...es, ...esTaxes },
  pt: { ...pt, ...ptTaxes },
  fr: { ...fr, ...frTaxes },
};

/** Every guide in one language. Only the server reads this, so nobody loads the other languages. */
export const guidesIn = (language: Language) => TEXTS[language];

export const isGuide = (id: string): id is GuideId => (GUIDES as string[]).includes(id);
