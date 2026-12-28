import { es } from "@/lib/es";
import type { Language, Words } from "@/lib/language";
import { pt } from "@/lib/pt";

const WORDS: Record<Language, Words | null> = { en: null, es, pt };

/** Only for the server, which sends a page the words it needs. English needs none. */
export const wordsOf = (language: Language): Words | null => WORDS[language];
