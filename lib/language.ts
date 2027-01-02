import { type Currency, DOLLARS } from "@/lib/currency";
import {
  formatAmount,
  formatBalance,
  formatDay,
  formatGain,
  formatRelativeTime,
  formatUsd,
  formatUsdShort,
} from "@/lib/format";
import { COVER, coverAmounts } from "@/lib/hidden";

/** The languages Folioheron speaks, each by its own name. Every text in the code is in English. */
export const LANGUAGES = { en: "English", es: "Español", pt: "Português", fr: "Français" } as const;
export type Language = keyof typeof LANGUAGES;

/** Dates and shortened amounts. Spanish as in the Americas, where a point comes before the cents. */
const LOCALES: Record<Language, string> = { en: "en-US", es: "es-US", pt: "pt-BR", fr: "fr-FR" };

/** A cookie, so that the server already sends the right language. */
export const LANGUAGE_COOKIE = "nexus-language";

export const isLanguage = (value: unknown): value is Language =>
  typeof value === "string" && Object.hasOwn(LANGUAGES, value);

/** What someone chose, or else the first language of their browser that Folioheron speaks. */
export function readLanguage(chosen: string | undefined, accepted?: string | null): Language {
  if (isLanguage(chosen)) return chosen;
  const wanted = (accepted ?? "").split(",").map((part) => {
    const [tag, ...rest] = part.trim().toLowerCase().split(";");
    const weight = rest.find((r) => r.trim().startsWith("q="));
    return { code: tag.split("-")[0], weight: weight ? Number(weight.trim().slice(2)) || 0 : 1 };
  });
  const best = wanted
    .sort((a, b) => b.weight - a.weight)
    .find((w) => w.weight && isLanguage(w.code));
  return best ? (best.code as Language) : "en";
}

/** English texts with what they are in another language. {0} stands for what is filled in. */
export type Words = Record<string, string>;

/** What can stand in a sentence. Anything else, such as part of a page, would show as "[object Object]". */
export type Filling = string | number | false | null | undefined;

/** Like React, this shows nothing for what isn't there: `isNew && "..."` can be false. */
const fill = (text: string, args: Filling[]) =>
  text.replace(/\{(\d)\}/g, (_, index) => {
    const arg = args[Number(index)];
    return arg === null || arg === undefined || arg === false ? "" : String(arg);
  });

/** Spaces around a text matter where it's shown, but not to what it means. */
function lookUp(words: Words | null, text: string): string | null {
  if (!words) return text;
  const bare = text.trim();
  const found = Object.hasOwn(words, bare) ? words[bare] : null;
  return found === null ? null : text.replace(bare, () => found);
}

interface Pattern {
  shape: RegExp;
  order: number[];
  text: string;
}
const SENTENCE_END = /(?<=[.!?]) (?=\p{Lu})/u;
const patterns = new WeakMap<Words, Pattern[]>();

/** The texts that have something filled in, the ones that say most first. */
function patternsOf(words: Words): Pattern[] {
  const known = patterns.get(words);
  if (known) return known;
  const fixed = (key: string) => key.replace(/\{\d\}/g, "").length;
  // "{0} on {1}" would fit almost anything.
  const letters = (key: string) => key.replace(/\{\d\}|[^\p{L}]/gu, "").length;
  const made = Object.keys(words)
    .filter((key) => /\{\d\}/.test(key) && !/<\d>/.test(key) && letters(key) > 3)
    .sort((a, b) => fixed(b) - fixed(a))
    .map((key) => ({
      shape: new RegExp(
        `^${key
          .split(/\{\d\}/)
          .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
          .join("([\\s\\S]+?)")}$`
      ),
      order: [...key.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1])),
      text: words[key],
    }));
  patterns.set(words, made);
  return made;
}

/**
 * Translate a text that was already filled in, such as an error or a notification from the server.
 * What Folioheron doesn't know stays as it is.
 */
export function translateSentence(words: Words | null, text: string, depth = 0): string {
  const whole = lookUp(words, text);
  if (!words || whole !== null) return whole ?? text;
  for (const { shape, order, text: other } of patternsOf(words)) {
    const match = shape.exec(text);
    // What is filled in never holds the end of a sentence: then this is about the next one too.
    if (!match || match.slice(1).some((part) => SENTENCE_END.test(part))) continue;
    const args: string[] = [];
    order.forEach((index, at) => {
      const part = match[at + 1];
      // One word is a name, such as that of a coin or a portfolio.
      args[index] =
        depth < 2 && part.includes(" ") ? translateSentence(words, part, depth + 1) : part;
    });
    return fill(other, args);
  }
  const sentences = text.split(SENTENCE_END);
  if (depth > 2 || sentences.length < 2) return text;
  return sentences.map((sentence) => translateSentence(words, sentence, 3)).join(" ");
}

/** Turns English into the language of whoever is reading. */
export interface Tr {
  (text: string, ...args: Filling[]): string;
  language: Language;
  locale: string;
  words: Words | null;
  /** A text that was already filled in somewhere else. */
  any: (text: string) => string;
  day: (day: string) => string;
  /** What the amounts below are shown in. They all take dollars. */
  currency: Currency;
  /** Whether someone covered their amounts. The next few then only say that there is one. */
  isHidden: boolean;
  usd: (value: number | null | undefined) => string;
  /** Never turned into another currency, as for taxes. With a code it is in that one already. */
  dollars: (value: number | null | undefined, code?: string) => string;
  /** The same, and which way it went. */
  dollarGain: (value: number, code?: string) => string;
  /** How many of a coin someone has. */
  amount: (value: number) => string;
  balance: (balance: string, decimals: number) => string;
  /** A notification, which can have amounts in it. */
  notice: (text: string) => string;
  /** What a coin costs or a whole market is worth, which is no secret. */
  price: (value: number | null | undefined) => string;
  /** Short enough for a column. */
  usdShort: (value: number | null | undefined) => string;
  /** Someone's own, and which way it went as well. */
  gain: (value: number) => string;
  /**
   * On a page that the server writes too, what it is in needs `suppressHydrationWarning`: a minute
   * can pass before the browser gets to it.
   */
  ago: (date: string | Date) => string;
  /** "A, B and C" */
  list: (names: string[]) => string;
}

export function makeTr(
  language: Language,
  words: Words | null,
  currency = DOLLARS,
  isHidden = false
): Tr {
  const locale = LOCALES[language];
  const tr = (text: string, ...args: Filling[]) => {
    const found = lookUp(words, text);
    return fill(found ?? text, args);
  };
  const any = (text: string) => translateSentence(words, text);
  const covered =
    <T extends unknown[]>(write: (...args: T) => string) =>
    (...args: T) => {
      const text = write(...args);
      return isHidden && text !== "—" ? COVER : text;
    };
  const joined = new Intl.ListFormat(locale, { type: "conjunction" });
  return Object.assign(tr, {
    language,
    locale,
    words,
    any,
    day: (day: string) => formatDay(day, locale),
    currency,
    isHidden,
    usd: covered((value: number | null | undefined) => formatUsd(value, currency)),
    dollars: covered((value: number | null | undefined, code: string = DOLLARS.code) =>
      formatUsd(value, { code, perUsd: 1 })
    ),
    dollarGain: covered((value: number, code: string = DOLLARS.code) =>
      formatGain(value, { code, perUsd: 1 })
    ),
    amount: covered(formatAmount),
    balance: covered(formatBalance),
    notice: (text: string) => any(isHidden ? coverAmounts(text) : text),
    price: (value: number | null | undefined) => formatUsd(value, currency),
    usdShort: (value: number | null | undefined) => formatUsdShort(value, locale, currency),
    gain: covered((value: number) => formatGain(value, currency)),
    ago: (date: string | Date) => any(formatRelativeTime(date)),
    // English lists get no comma before "and" here.
    list: (names: string[]) => joined.format(names).replace(/, and /, " and "),
  });
}
