import { expect, it } from "vitest";
import { readCoinAddress } from "@/lib/coin-wallets";

const network = (text: string) => readCoinAddress(text)?.place.name ?? null;

it("knows every kind of Bitcoin address, and Solana's", () => {
  for (const address of [
    "1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2",
    "3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy",
    "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4",
    "bc1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3qccfmv3",
    "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
  ]) {
    expect(network(address), address).toBe("Bitcoin");
  }
  expect(network("9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM")).toBe("Solana");
});

it("keeps an address the way its network writes it", () => {
  const segwit = "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4";
  expect(readCoinAddress(` bitcoin:${segwit.toUpperCase()} `)?.address).toBe(segwit);
  const older = "1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2";
  expect(readCoinAddress(older)?.address).toBe(older);
});

it("takes nothing else for an address", () => {
  for (const text of [
    "",
    "vitalik.eth",
    "0xd8da6bf26964af9d7eed9e03e53415d37aa96045",
    // One letter wrong.
    "1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN3",
    "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5",
    // The test network.
    "tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kxpjzsx",
    // A private key, which nobody should ever type in.
    "5HueCGU8rMjxEXxiPuD5BDku4MkFqeZyd4dZ1jvhTVqvbTLvyTJ",
    "x".repeat(200),
  ]) {
    expect(network(text), text).toBeNull();
  }
});
