import { es } from "@/lib/es";
import type { Language, Words } from "@/lib/language";

/** Only for the server, which sends a page the words it needs. English needs none. */
export const wordsOf = (language: Language): Words | null => (language === "es" ? es : null);
