/**
 * Whether the address of a website is the one of a well-known exchange or wallet, or only looks
 * like it. All of it happens in the browser, and nothing here opens the website.
 */
import { looksSecret } from "@/lib/key-text";
import { OFFICIAL, type OfficialSite } from "@/lib/official-sites";

export const CHECK_WEBSITE = "/market/check-website";

/** How an address pretends to belong to someone. */
export type Trick =
  /** The real address is in front, as in coinbase.com.example.io. */
  | "front"
  /** The real address is before an @, which browsers ignore. */
  | "at"
  /** Letters that look alike, or one that is wrong, missing or too many. */
  | "spelling"
  /** The name with something else around it, or with another ending. */
  | "name";

export type SiteReading =
  | { state: "secret" }
  | { state: "unknown" }
  | {
      state: "read";
      /** The whole name, as the browser would use it. */
      host: string;
      /** The part that says whose it is, such as example.com in login.example.com. */
      owner: string;
      isEmail: boolean;
      official: OfficialSite | null;
      /** Whom it looks like, and how. */
      alike: { site: OfficialSite; trick: Trick } | null;
      /** Letters of another alphabet, or with accents. */
      hasOddLetters: boolean;
      /** Only numbers, where a name should be. */
      isNumber: boolean;
      /** Hides where it leads. */
      isShort: boolean;
      /** Anyone can put a page there without paying or saying who they are. */
      isFree: boolean;
    };

const SHORT = new Set(
  "bit.ly t.co tinyurl.com goo.gl ow.ly is.gd cutt.ly rebrand.ly shorturl.at rb.gy t.ly lnkd.in buff.ly s.id".split(
    " "
  )
);
const FREE =
  "vercel.app netlify.app github.io pages.dev workers.dev web.app firebaseapp.com webflow.io weebly.com wixsite.com blogspot.com wordpress.com sites.google.com docs.google.com forms.gle godaddysites.com framer.app framer.website herokuapp.com notion.site carrd.co typedream.app gitbook.io linktr.ee".split(
    " "
  );

/** Letters of other alphabets that look like ours, and digits that stand in for letters. */
const LOOKALIKES: Record<string, string> = {
  ...{ а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", і: "i", ј: "j", ѕ: "s", ԁ: "d" },
  ...{ һ: "h", к: "k", м: "m", т: "t", в: "b", н: "h", ӏ: "l", ɡ: "g", ո: "n", ѵ: "v", ԛ: "q" },
  ...{ α: "a", ο: "o", ρ: "p", ν: "v", ι: "i", κ: "k", τ: "t", υ: "u", ε: "e", ω: "w", χ: "x" },
  ...{ ı: "i", ł: "l", ø: "o", đ: "d" },
};
const DIGITS: Record<string, string> = { "0": "o", "1": "l", "3": "e", "4": "a", "5": "s" };

const plainLetters = (text: string) =>
  [...text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")]
    .map((letter) => LOOKALIKES[letter] ?? letter)
    .join("");
/** What the eye makes of it: rn for m, vv for w, a digit for a letter, and l for i. */
const seen = (text: string) =>
  plainLetters(text)
    .replace(/[01345]/g, (digit) => DIGITS[digit])
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/i/g, "l");

/** Whether one letter was changed, left out, added, or swapped with the next. */
export function isOneOff(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const [x, y] = [a.slice(start), b.slice(start)];
  if (x.length !== y.length) {
    return x.length > y.length ? x.slice(1) === y : x === y.slice(1);
  }
  return x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

const isWithin = (host: string, site: string) => host === site || host.endsWith(`.${site}`);

/** Endings of two parts, such as com.br, where the name comes before both. */
const TWO_PARTS = /\.(com|co|org|net|gov|gob|gouv|edu|ac|or|ne)\.[a-z]{2}$/;
function ownerOf(host: string): string {
  const free = FREE.find((f) => isWithin(host, f));
  // On these the part before says whose page it is, if anything does.
  const kept = free ? free.split(".").length + 1 : TWO_PARTS.test(host) ? 3 : 2;
  return host.split(".").slice(-kept).join(".");
}

const wordOf = ({ sites }: OfficialSite) => sites[0].split(".")[0];

/** Which part of the name to compare: every word of it, without the ending. */
function findAlike(host: string, before: string): { site: OfficialSite; trick: Trick } | null {
  const named = (text: string) =>
    OFFICIAL.find(({ sites }) => sites.some((s) => text === s || text === `www.${s}`));
  const first = named(before);
  if (first) return { site: first, trick: "at" };
  const front = OFFICIAL.find(({ sites }) =>
    sites.some((s) => host.startsWith(`${s}.`) || host.includes(`.${s}.`))
  );
  if (front) return { site: front, trick: "front" };

  const labels = host.split(".").slice(0, -1);
  const words = [...labels, ...labels.flatMap((l) => l.split("-"))];
  const known = OFFICIAL.filter((o) => o.kind !== "none");
  const exact = known.find((o) => words.includes(wordOf(o)));
  if (exact) return { site: exact, trick: "name" };
  const looks = known.find((o) => words.some((w) => seen(w) === seen(wordOf(o))));
  if (looks) return { site: looks, trick: "spelling" };
  const own = known.filter((o) => o.kind === "own");
  // The shorter ones are also part of other words, so those have to come first.
  const inside = own.find((o) => {
    const word = seen(wordOf(o));
    return labels.some((l) =>
      word.length >= 6 ? seen(l).includes(word) : word.length === 5 && seen(l).startsWith(word)
    );
  });
  if (inside) return { site: inside, trick: "name" };
  // Short names are one letter from many honest words, and few people get the first letter wrong.
  const typo = own.find((o) => {
    const word = wordOf(o);
    return word.length >= 6 && words.some((w) => w[0] === word[0] && isOneOff(w, word));
  });
  return typo ? { site: typo, trick: "spelling" } : null;
}

/** What was pasted, or null when that is nothing. */
export function readWebsite(input: string): SiteReading | null {
  const text = input.replace(/[\u200b-\u200f\u2060\ufeff]/g, "").trim();
  if (!text) return null;
  if (looksSecret(text)) return { state: "secret" };
  const isEmail = /^(mailto:)?[^\s@/:]+@[^\s@/:]+$/i.test(text);
  const address = isEmail ? text.split("@")[1] : text;
  if (/\s/.test(address)) return { state: "unknown" };
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(address);
  if (hasScheme && !/^https?:/i.test(address)) return { state: "unknown" };
  let url: URL;
  try {
    url = new URL(hasScheme ? address : `https://${address}`);
  } catch {
    return { state: "unknown" };
  }
  const host = url.hostname.replace(/\.$/, "");
  const isNumber = /^[\d.]+$/.test(host) || host.startsWith("[");
  if (!isNumber && !/\.[a-z][a-z\d-]+$/.test(host)) return { state: "unknown" };
  // The browser writes letters of other alphabets in code, so those are read from what was typed.
  const typed = address
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split(/[/?#\\]/)[0]
    .replace(/^.*@/, "")
    .replace(/:\d*$/, "");
  const hasOddLetters = host.split(".").some((label) => label.startsWith("xn--"));
  const official = OFFICIAL.find(({ sites }) => sites.some((s) => isWithin(host, s))) ?? null;
  const looksAs = hasOddLetters && !typed.includes("xn--") ? plainLetters(typed) : host;
  const before = (isEmail ? text.split("@")[0] : url.username).toLowerCase();
  const alike = official || isNumber ? null : findAlike(looksAs, before);
  return {
    state: "read",
    host,
    owner: isNumber ? host : ownerOf(host),
    isEmail,
    official,
    // The name is right to the eye, and only another letter makes it another address.
    alike:
      alike && hasOddLetters && alike.trick === "name" ? { ...alike, trick: "spelling" } : alike,
    hasOddLetters,
    isNumber,
    isShort: SHORT.has(host.replace(/^www\./, "")),
    isFree: FREE.some((f) => isWithin(host, f)),
  };
}
