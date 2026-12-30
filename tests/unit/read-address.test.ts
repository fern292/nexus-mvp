import { describe, expect, it } from "vitest";
import {
  cleanAddress,
  findToken,
  firstDifference,
  isSame,
  looksLike,
  readAddress,
} from "@/lib/read-address";

const say = (text: string) => {
  const reading = readAddress(text);
  return reading?.state === "read" ? `${reading.kind} ${reading.check}` : (reading?.state ?? null);
};
const VITALIK = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";
const SEGWIT = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4";

describe("reading an address", () => {
  it.each([
    [VITALIK, "ethereum right"],
    [VITALIK.toLowerCase(), "ethereum none"],
    [VITALIK.replace("dA6", "DA6"), "ethereum wrong"],
    ["1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2", "bitcoin right"],
    ["1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN3", "bitcoin wrong"],
    ["1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN", "bitcoin wrong"],
    ["3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy", "bitcoin right"],
    [SEGWIT, "bitcoin right"],
    [SEGWIT.toUpperCase(), "bitcoin right"],
    [SEGWIT.replace("3t4", "3t5"), "bitcoin wrong"],
    ["bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr", "bitcoin right"],
    ["tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx", "bitcoin-test right"],
    ["9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM", "solana none"],
    ["TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t", "tron right"],
    ["TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6u", "tron wrong"],
    ["rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh", "xrp right"],
    ["rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTi", "xrp wrong"],
  ])("%s is %s", (text, expected) => expect(say(text)).toBe(expected));

  it("knows what isn't one", () => {
    expect(say("  ")).toBeNull();
    expect(say("vitalik.eth")).toBe("name");
    expect(readAddress(VITALIK.slice(0, -1))).toEqual({ state: "length", has: 41 });
    expect(say("hello")).toBe("unknown");
    expect(say(`0x${"ab".repeat(32)}`)).toBe("secret");
    expect(say("5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ")).toBe("secret");
    const phrase = "test test test test test test test test test test test junk";
    expect(say(phrase)).toBe("secret");
    expect(
      say(
        phrase
          .split(" ")
          .map((w, i) => `${i + 1}. ${w}`)
          .join("\n")
      )
    ).toBe("secret");
  });

  it("reads one with spaces, and the link of a QR code", () => {
    expect(cleanAddress(` bitcoin:${SEGWIT.toUpperCase()}?amount=0.1 `)).toBe(SEGWIT);
    expect(cleanAddress(`ethereum:${VITALIK}@1`)).toBe(VITALIK);
    expect(say(VITALIK.match(/.{1,4}/g)!.join(" "))).toBe("ethereum right");
  });

  it("warns about addresses nobody has the key for", () => {
    for (const text of [
      `0x${"0".repeat(40)}`,
      "1BitcoinEaterAddressDontSendf59kuE",
      "1".repeat(32),
    ]) {
      expect(readAddress(text), text).toMatchObject({ isNobody: true });
    }
    expect(readAddress(VITALIK)).toMatchObject({ isNobody: false });
  });
});

describe("comparing addresses", () => {
  const fake = "0xd8da00000000000000000000000000000000a045".replace("a045", "6045");
  it("tells a lookalike from the same address", () => {
    expect(isSame(VITALIK, VITALIK.toLowerCase())).toBe(true);
    expect(looksLike(VITALIK, VITALIK.toLowerCase())).toBe(false);
    expect(looksLike(VITALIK, fake)).toBe(true);
    expect(looksLike(VITALIK, `0x${"1".repeat(40)}`)).toBe(false);
    // On Solana large and small letters are different ones.
    const solana = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
    expect(isSame(solana, solana.toLowerCase())).toBe(false);
  });

  it("says where they first differ", () => {
    expect(firstDifference(VITALIK, VITALIK.toLowerCase())).toBeNull();
    expect(firstDifference(VITALIK, fake)).toBe(7);
    expect(firstDifference("abc", "abcd")).toBe(4);
  });

  it("knows the contract of a token, on every network", () => {
    const kaspa = [{ contract: `base:0x${"2".repeat(40)}`, name: "Some coin" }];
    expect(findToken(`0x${"2".repeat(40)}`, kaspa)?.name).toBe("Some coin");
    expect(findToken("0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", [])?.name).toBe("USD Coin");
    expect(findToken(VITALIK, kaspa)).toBeNull();
  });
});
