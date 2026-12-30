import type { GuideId } from "@/lib/guides";
import type { WordId } from "@/lib/word-list";
import { en } from "@/lib/crypto-words/en";
import { es } from "@/lib/crypto-words/es";
import { fr } from "@/lib/crypto-words/fr";
import { pt } from "@/lib/crypto-words/pt";
import type { Language } from "@/lib/language";

/** What the file of each language has: the word as people there say it, and what it means. */
export type WordTexts = Record<WordId, [word: string, means: string]>;

const TEXTS: Record<Language, WordTexts> = { en, es, pt, fr };

/** Every word in one language. Only the server reads this, so nobody loads the other languages. */
export const wordsIn = (language: Language) => TEXTS[language];

/** Where there is more to read about a word. */
export const GUIDE_ABOUT: Record<string, GuideId | undefined> = {
  wallet: "what-is-a-crypto-wallet",
  "market-cap": "what-is-market-cap",
  "network-fee": "what-are-network-fees",
  stablecoin: "what-is-a-stablecoin",
  staking: "what-is-staking",
};
