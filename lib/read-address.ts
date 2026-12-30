/**
 * What an address says about itself: the network it belongs to, and whether it was mistyped. All of
 * it happens in the browser, so nobody learns whom someone is about to pay.
 */
import { sha256 } from "@noble/hashes/sha256";
import { base58, base58xrp, bech32, bech32m, createBase58check } from "@scure/base";
import { isAddress } from "viem";
import { FAMOUS } from "@/lib/famous-list";
import { looksSecret } from "@/lib/key-text";
import { NETWORKS, splitKey } from "@/lib/networks";

export type AddressKind =
  | "ethereum"
  | "bitcoin"
  | "bitcoin-test"
  | "solana"
  | "tron"
  | "litecoin"
  | "dogecoin"
  | "cardano"
  | "xrp";

export type Reading =
  /** Something that can spend coins, which nobody should paste anywhere. */
  | { state: "secret" }
  /** A name such as vitalik.eth. */
  | { state: "name"; text: string }
  /** It starts like an Ethereum address, and has another length. */
  | { state: "length"; has: number }
  | { state: "unknown" }
  | {
      state: "read";
      text: string;
      kind: AddressKind;
      /** Whether its own check says that it is as it was. "none" when it has no such check. */
      check: "right" | "wrong" | "none";
      /** Nobody has the key for this one: what is sent there is gone. */
      isNobody: boolean;
    };

const ETHEREUM_LENGTH = 42;
const base58check = createBase58check(sha256);
const NOBODY = /^(0x0{40}|0x0{36}dead|0xdead0{32}beef|1{32}|1BitcoinEaterAddressDontSendf59kuE)$/i;

function attempt<T>(read: () => T): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}

/** Kinds that end in four bytes to check, by their first letter and the number they start with. */
const CHECKED: Array<{ kind: AddressKind; starts: RegExp; versions: number[] }> = [
  { kind: "bitcoin", starts: /^[13]/, versions: [0x00, 0x05] },
  { kind: "tron", starts: /^T/, versions: [0x41] },
  { kind: "litecoin", starts: /^[LM]/, versions: [0x30, 0x32] },
  { kind: "dogecoin", starts: /^[DA9]/, versions: [0x1e, 0x16] },
  { kind: "bitcoin-test", starts: /^[mn2]/, versions: [0x6f, 0xc4] },
];

/** The newer kind of address, which begins with letters for its network and a 1. */
const LETTERED: Array<{ kind: AddressKind; prefix: string }> = [
  { kind: "bitcoin", prefix: "bc" },
  { kind: "bitcoin-test", prefix: "tb" },
  { kind: "litecoin", prefix: "ltc" },
  { kind: "cardano", prefix: "addr" },
];

function isLetteredRight(kind: AddressKind, text: string): boolean {
  const address = text as `${string}1${string}`;
  if (kind === "cardano") return attempt(() => bech32.decode(address, false)) !== null;
  const older = attempt(() => bech32.decode(address));
  const newer = attempt(() => bech32m.decode(address));
  const words = (older ?? newer)?.words;
  const data = words && attempt(() => bech32.fromWords(words.slice(1)));
  if (!data) return false;
  // Version 0 has the older check, and every later one the newer.
  return words[0] === 0
    ? older !== null && (data.length === 20 || data.length === 32)
    : newer !== null && words[0] <= 16 && data.length >= 2 && data.length <= 40;
}

function isXrpRight(text: string): boolean {
  const bytes = attempt(() => base58xrp.decode(text));
  if (bytes?.length !== 25) return false;
  const sum = sha256(sha256(bytes.slice(0, 21)));
  return bytes.slice(21).every((byte, i) => byte === sum[i]);
}

function readKind(text: string): { kind: AddressKind; check: "right" | "wrong" | "none" } | null {
  const checked = (kind: AddressKind, isRight: boolean) =>
    ({ kind, check: isRight ? "right" : "wrong" }) as const;
  if (/^0x[\da-f]{40}$/i.test(text)) {
    const digits = text.slice(2);
    // Only one with both large and small letters can be checked: which are large is the check.
    if (digits === digits.toLowerCase() || digits === digits.toUpperCase()) {
      return { kind: "ethereum", check: "none" };
    }
    return checked("ethereum", isAddress(`0x${digits}`));
  }
  const lettered = LETTERED.find(({ prefix }) =>
    new RegExp(`^${prefix}1[a-z0-9]{10,}$`, "i").test(text)
  );
  if (lettered) return checked(lettered.kind, isLetteredRight(lettered.kind, text));
  // A Solana address is any 32 bytes, which is longer than the kinds below.
  if (attempt(() => base58.decode(text))?.length === 32) return { kind: "solana", check: "none" };
  if (!/^[A-Za-z0-9]{25,36}$/.test(text)) return null;
  if (/^r/.test(text)) return checked("xrp", isXrpRight(text));
  const bytes = attempt(() => base58check.decode(text));
  const right = bytes?.length === 21 && CHECKED.find((c) => c.versions.includes(bytes[0]));
  if (right) return checked(right.kind, true);
  const likely = CHECKED.find((c) => c.starts.test(text));
  return likely ? checked(likely.kind, false) : null;
}

/** An address the way it is copied: with spaces, or as the link a QR code holds. */
export const cleanAddress = (input: string) => {
  const text = input
    .replace(/[\s\u200b-\u200f\u2060\ufeff]+/g, "")
    .replace(
      /^(bitcoin|ethereum|solana|litecoin|dogecoin|tron|cardano|web\+cardano|xrpl?|ripple):/i,
      ""
    )
    .replace(/[?@].*$/, "");
  // This kind means the same in capitals, as QR codes have it.
  return /^(BC|TB|LTC)1[A-Z0-9]+$/.test(text) ? text.toLowerCase() : text;
};

/** What was pasted, or null when that is nothing. */
export function readAddress(input: string): Reading | null {
  if (!input.trim()) return null;
  const text = cleanAddress(input);
  const words = input.toLowerCase().match(/\b[a-z]{3,8}\b/g) ?? [];
  if (looksSecret(input) || looksSecret(text) || words.length >= 12) return { state: "secret" };
  if (/^[^\s.]+(\.[^\s.]+)*\.[a-z]{2,}$/i.test(text)) return { state: "name", text };
  const found = readKind(text);
  if (found) return { state: "read", text, ...found, isNobody: NOBODY.test(text) };
  return /^0x[\da-z]*$/i.test(text) && text.length !== ETHEREUM_LENGTH
    ? { state: "length", has: text.length }
    : { state: "unknown" };
}

const ENDS = 3;
/** Without what every address of its kind begins with, and in small letters where those don't count. */
const core = (address: string) =>
  /^(0x|bc1)/i.test(address) ? address.toLowerCase().replace(/^(0x|bc1[qp])/, "") : address;

export const isSame = (a: string, b: string) => core(a) === core(b);

/**
 * Whether two addresses begin and end alike and still differ. That hardly ever happens by itself:
 * scammers make such addresses, and hope that people only look at the ends.
 */
export function looksLike(a: string, b: string): boolean {
  const [x, y] = [core(a), core(b)];
  return x !== y && x.slice(0, ENDS) === y.slice(0, ENDS) && x.slice(-ENDS) === y.slice(-ENDS);
}

export interface Known {
  address: string;
  name: string;
}

const TOKENS = NETWORKS.flatMap((network) =>
  network.tokens.map((t) => ({ address: t.address, name: t.name }))
);

/** The contract of a token, which is no place to send coins to. */
export function findToken(
  address: string,
  market: Array<{ contract: string; name: string }>
): Known | null {
  const listed = market.flatMap(({ contract, name }) => {
    const place = splitKey(contract);
    return place ? [{ address: place.address, name }] : [];
  });
  return [...listed, ...TOKENS].find((t) => isSame(t.address, address)) ?? null;
}

export const PUBLISHED: Known[] = FAMOUS.flatMap(({ name, bitcoin, ethereum, arbitrum }) =>
  [...(bitcoin ?? []), ...(ethereum ?? []), ...(arbitrum ?? [])].map((address) => ({
    address,
    name,
  }))
);

/** Where two addresses first differ, counted from 1. Null when they are the same. */
export function firstDifference(a: string, b: string): number | null {
  const [x, y] = [a, b].map((t) => (/^(0x|bc1)/i.test(t) ? t.toLowerCase() : t));
  if (x === y) return null;
  const at = [...x].findIndex((letter, i) => letter !== y[i]);
  return (at === -1 ? x.length : at) + 1;
}
