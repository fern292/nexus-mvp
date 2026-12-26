import { expect, it } from "vitest";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { isSignedBy } from "@/lib/chain";

it("checks an ordinary account against the real network", async () => {
  const account = privateKeyToAccount(generatePrivateKey());
  const signature = await account.signMessage({ message: "hello" });
  expect(await isSignedBy(account.address, "hello", signature)).toBe(true);
  expect(await isSignedBy(account.address, "other", signature)).toBe(false);
  // USDC: a contract without a signature check of its own.
  expect(await isSignedBy("0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", "hello", signature)).toBe(false);
}, 60_000);
