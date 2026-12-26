import { describe, expect, it } from "vitest";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { createSiweMessage } from "viem/siwe";
import { findOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNonce, verifySignIn } from "@/lib/siwe";
import { setUpTestWorld } from "../support/setup";

setUpTestWorld();

const HOST = "nexus.test";

async function sign(nonce: string, domain = HOST) {
  const account = privateKeyToAccount(generatePrivateKey());
  const message = createSiweMessage({
    address: account.address,
    chainId: 1,
    domain,
    nonce,
    uri: `https://${domain}`,
    version: "1",
  });
  return { account, message, signature: await account.signMessage({ message }) };
}

describe("verifySignIn", () => {
  it("accepts a fresh signature and returns who signed", async () => {
    const { account, message, signature } = await sign(await createNonce());
    expect(await verifySignIn(message, signature, HOST)).toBe(account.address.toLowerCase());
  });

  it("refuses the same signature a second time", async () => {
    const { message, signature } = await sign(await createNonce());
    const results = await Promise.all([
      verifySignIn(message, signature, HOST),
      verifySignIn(message, signature, HOST),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(await verifySignIn(message, signature, HOST)).toBeNull();
  });

  it("refuses a nonce this server never gave out, or one that ran out", async () => {
    const made = await sign("abcdefgh12345678");
    expect(await verifySignIn(made.message, made.signature, HOST)).toBeNull();

    const late = await sign(await createNonce());
    await prisma.verificationToken.updateMany({ data: { expires: new Date(0) } });
    expect(await verifySignIn(late.message, late.signature, HOST)).toBeNull();
  });

  it("refuses a message signed for another site", async () => {
    const { message, signature } = await sign(await createNonce(), "evil.test");
    expect(await verifySignIn(message, signature, HOST)).toBeNull();
  });

  it("refuses someone else's signature", async () => {
    const { message } = await sign(await createNonce());
    const other = await sign(await createNonce());
    expect(await verifySignIn(message, other.signature, HOST)).toBeNull();
    expect(await verifySignIn("not a message", "0x00", HOST)).toBeNull();
  });
});

describe("findOrCreateUser", () => {
  it("never signs anyone in to an account that only follows their wallet", async () => {
    const watcher = await findOrCreateUser("0x2222222222222222222222222222222222222222");
    const watched = "0x3333333333333333333333333333333333333333";
    await prisma.wallet.create({ data: { userId: watcher.id, address: watched } });

    const owner = await findOrCreateUser(watched);
    expect(owner.id).not.toBe(watcher.id);
    expect((await findOrCreateUser(watched)).id).toBe(owner.id);
  });
});
