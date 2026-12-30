import { DOLLARS, readCurrency } from "@/lib/currency";
import { isLanguage, type Language } from "@/lib/language";
import { type LookChoice, LOOKS } from "@/lib/look";

/** Where someone makes a price box for their own website. */
export const PRICE_BOX = "/market/price-box";
export const MAX_IN_BOX = 5;
const ROW_HEIGHT = 48;

/** As large as the box is on the other website, which can't make room for it by itself. */
export const boxSize = (coins: number) => ({
  width: 320,
  height: coins === 1 ? 150 : 54 + coins * ROW_HEIGHT,
});

export interface PriceBox {
  /** One, or up to five in the order they are shown. */
  coins: string[];
  code: string;
  language: Language;
  look: LookChoice;
}

/** The box itself, the only thing of Folioheron that other websites may show inside a page. */
export const boxPath = ({ coins, code, language, look }: PriceBox) =>
  `/embed/${coins.map(encodeURIComponent).join(",")}?${new URLSearchParams({ currency: code, lang: language, look })}`;

/** The coins in such an address. Some programs write the commas between them in another way. */
export function readCoins(part: string): string[] {
  let text = part;
  try {
    text = decodeURIComponent(part);
  } catch {
    // Not written the way addresses are, so no coin will match it.
  }
  return [...new Set(text.split(",").filter(Boolean))].slice(0, MAX_IN_BOX);
}

/** What such an address asks for. Whatever is missing or wrong becomes what most people want. */
export function readBox(query: URLSearchParams): Omit<PriceBox, "coins"> {
  const language = query.get("lang");
  return {
    code: readCurrency(query.get("currency") ?? DOLLARS.code),
    language: isLanguage(language) ? language : "en",
    look: LOOKS.find((look) => look === query.get("look")) ?? "light",
  };
}

/**
 * The look in the browser's own terms. The box and the frame around it must say the same, or the
 * browser puts a white or black ground behind the box's round corners.
 */
export const BOX_SCHEME: Record<LookChoice, string> = {
  dark: "dark",
  light: "light",
  device: "light dark",
};
