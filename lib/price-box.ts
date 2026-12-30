import { DOLLARS, readCurrency } from "@/lib/currency";
import { isLanguage, type Language } from "@/lib/language";
import { type LookChoice, LOOKS } from "@/lib/look";

/** Where someone makes a price box for their own website. */
export const PRICE_BOX = "/market/price-box";
/** As large as the box is on the other website. */
export const BOX_SIZE = { width: 320, height: 150 };

export interface PriceBox {
  coin: string;
  code: string;
  language: Language;
  look: LookChoice;
}

/** The box itself, the only thing of Folioheron that other websites may show inside a page. */
export const boxPath = ({ coin, code, language, look }: PriceBox) =>
  `/embed/${encodeURIComponent(coin)}?${new URLSearchParams({ currency: code, lang: language, look })}`;

/** What such an address asks for. Whatever is missing or wrong becomes what most people want. */
export function readBox(query: URLSearchParams): Omit<PriceBox, "coin"> {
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
