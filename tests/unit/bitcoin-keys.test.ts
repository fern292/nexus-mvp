import { HDKey } from "@scure/bip32";
import { expect, it } from "vitest";
import { deriveAddresses, readWalletKey, writeWalletKey, type Kind } from "@/lib/bitcoin-keys";
import { readCoinAddress } from "@/lib/coin-wallets";
import { looksLikeWalletKey, looksSecret } from "@/lib/key-text";

// The example wallet of the Bitcoin standards, with the addresses they say it has.
const words = `${"abandon ".repeat(11)}about`;
const seed = Buffer.from(
  "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4",
  "hex"
);
const account = (purpose: number) => HDKey.fromMasterSeed(seed).derive(`m/${purpose}'/0'/0'`);

it.each<[Kind, number, string, string]>([
  ["xpub", 44, "1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA", "1J3J6EvPrv8q6AC3VCjWV45Uf3nssNMRtH"],
  ["ypub", 49, "37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf", "34K56kSjgUCUSD8GTtuF7c9Zzwokbs6uZ7"],
  [
    "zpub",
    84,
    "bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu",
    "bc1q8c6fshw2dlwun7ekn9qwf37cu2rn755upcp6el",
  ],
  [
    "tr",
    86,
    "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
    "bc1p3qkhfews2uk44qtvauqyr2ttdsw7svhkl9nkm9s9c3x4ax5h60wqwruhk7",
  ],
])("works out the addresses of a wallet with %s", (kind, purpose, first, change) => {
  const text = writeWalletKey(account(purpose), kind);
  expect(text.startsWith(kind)).toBe(true);
  const key = readWalletKey(` ${text} `)!;
  expect(key.kind).toBe(kind);
  expect(deriveAddresses(key, 0, 0, 2)[0]).toBe(first);
  expect(deriveAddresses(key, 0, 1, 1)).toEqual(deriveAddresses(key, 0, 0, 2).slice(1));
  expect(deriveAddresses(key, 1, 0, 1)).toEqual([change]);
  expect(writeWalletKey(key.key, kind)).toBe(text);
  expect(readCoinAddress(text)).toMatchObject({ address: text, place: { name: "Bitcoin" } });
});

it("knows the key the standard writes for its example, and refuses a mistyped one", () => {
  const zpub =
    "zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs";
  expect(writeWalletKey(account(84), "zpub")).toBe(zpub);
  expect(readWalletKey(`${zpub.slice(0, -1)}t`)).toBeNull();
  expect(readWalletKey(`tr(${zpub})`)).toBeNull();
  expect(readWalletKey(`(${zpub}`)).toBeNull();
});

it("tells secrets from what is public", () => {
  const secret = account(84).privateExtendedKey;
  for (const text of [
    words,
    words.replaceAll(" ", ", "),
    secret,
    `z${secret.slice(1)}`,
    "KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn",
    `0x${"1f".repeat(32)}`,
  ]) {
    expect(looksSecret(text), text.slice(0, 12)).toBe(true);
    expect(looksLikeWalletKey(text)).toBe(false);
    expect(readCoinAddress(text)).toBeNull();
  }
  for (const text of [
    writeWalletKey(account(84), "zpub"),
    writeWalletKey(account(86), "tr"),
    "vitalik.eth",
    "0xd8da6bf26964af9d7eed9e03e53415d37aa96045",
    "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
    "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM",
  ]) {
    expect(looksSecret(text), text.slice(0, 12)).toBe(false);
  }
});
