import { secp256k1, schnorr } from "@noble/curves/secp256k1";
import { ripemd160 } from "@noble/hashes/ripemd160";
import { sha256 } from "@noble/hashes/sha256";
import { bech32, bech32m, createBase58check } from "@scure/base";
import { HDKey } from "@scure/bip32";
import { looksLikeWalletKey } from "@/lib/key-text";

/** The kinds of address a Bitcoin wallet can use. A wallet sticks to one of them. */
export type Kind = "xpub" | "ypub" | "zpub" | "tr";

const base58check = createBase58check(sha256);
/** The first four bytes of a key say which kind of address goes with it. */
const PREFIX = { xpub: 0x0488b21e, ypub: 0x049d7cb2, zpub: 0x04b24746 };

interface WalletKey {
  kind: Kind;
  key: HDKey;
}

/** Read the public key of a whole wallet. Null when it is anything else, or mistyped. */
export function readWalletKey(input: string): WalletKey | null {
  const text = input.trim();
  if (!looksLikeWalletKey(text)) return null;
  const inside = text.match(/^tr\((xpub\w+)\)$/)?.[1];
  if (!inside && /[()]/.test(text)) return null;
  const kind = inside ? "tr" : (text.slice(0, 4) as Kind);
  try {
    const bytes = base58check.decode(inside ?? text);
    new DataView(bytes.buffer, bytes.byteOffset).setUint32(0, PREFIX.xpub);
    return { kind, key: HDKey.fromExtendedKey(base58check.encode(bytes)) };
  } catch {
    return null;
  }
}

/** The way Folioheron keeps a key: one that says itself which kind of address goes with it. */
export function writeWalletKey(key: HDKey, kind: Kind): string {
  if (kind === "tr") return `tr(${key.publicExtendedKey})`;
  const bytes = base58check.decode(key.publicExtendedKey);
  new DataView(bytes.buffer, bytes.byteOffset).setUint32(0, PREFIX[kind]);
  return base58check.encode(bytes);
}

const hash160 = (bytes: Uint8Array) => ripemd160(sha256(bytes));
const withByte = (byte: number, bytes: Uint8Array) => Uint8Array.from([byte, ...bytes]);

function addressOf(publicKey: Uint8Array, kind: Kind): string {
  if (kind === "xpub") return base58check.encode(withByte(0, hash160(publicKey)));
  if (kind === "zpub") return bech32.encode("bc", [0, ...bech32.toWords(hash160(publicKey))]);
  if (kind === "ypub") {
    const script = Uint8Array.from([0, 20, ...hash160(publicKey)]);
    return base58check.encode(withByte(5, hash160(script)));
  }
  // The newest kind adds a number to the key that follows from the key itself.
  const { lift_x, bytesToNumberBE, taggedHash } = schnorr.utils;
  const x = publicKey.slice(1);
  const tweak = bytesToNumberBE(taggedHash("TapTweak", x));
  const point = lift_x(bytesToNumberBE(x)).add(secp256k1.ProjectivePoint.BASE.multiply(tweak));
  return bech32m.encode("bc", [1, ...bech32m.toWords(point.toRawBytes(true).slice(1))]);
}

/** Addresses to give to others, and those a wallet sends its own change to. */
export const CHAINS = [0, 1] as const;
export type Chain = (typeof CHAINS)[number];

/** Some of a wallet's addresses, in the order wallets use them. */
export function deriveAddresses(
  { key, kind }: WalletKey,
  chain: Chain,
  from: number,
  count: number
): string[] {
  const branch = key.deriveChild(chain);
  return Array.from({ length: count }, (_, i) =>
    addressOf(branch.deriveChild(from + i).publicKey!, kind)
  );
}

/**
 * The keys an "xpub" can stand for. Some wallets write that whatever kind of address they use, so
 * the one that was used has to be looked for. The likeliest comes first.
 */
export function possibleKeys(found: WalletKey): WalletKey[] {
  if (found.kind !== "xpub") return [found];
  return (["zpub", "tr", "ypub", "xpub"] as const).map((kind) => ({ kind, key: found.key }));
}
