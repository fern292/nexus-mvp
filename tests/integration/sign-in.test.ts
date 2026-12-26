import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hashMessage } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { createSiweMessage } from "viem/siwe";
import { NextRequest } from "next/server";
import { GET as getNonce } from "@/app/api/auth/nonce/route";
import { authOptions, findOrCreateUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createNonce, SignInUnavailable, verifySignIn } from "@/lib/siwe";
import { fake, setUpTestWorld } from "../support/setup";

setUpTestWorld();

const HOST = "nexus.test";

async function sign(nonce: string, domain = HOST, chainId = 1) {
  const account = privateKeyToAccount(generatePrivateKey());
  const message = createSiweMessage({
    address: account.address,
    chainId,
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

describe("accounts that Ethereum says have code", () => {
  const DELEGATE = "11".repeat(20);

  it("still accepts the key of an account that only delegates to a wallet", async () => {
    const { account, message, signature } = await sign(await createNonce());
    const address = account.address.toLowerCase();
    fake.state.accounts[address] = { code: `0xef0100${DELEGATE}` };
    expect(await verifySignIn(message, signature, HOST)).toBe(address);
  });

  it.each([
    ["retired it for a wallet", `0xef0101${DELEGATE}`],
    ["became a contract", "0x6080604052"],
  ])("refuses the old key of an account that %s", async (_, code) => {
    const { account, message, signature } = await sign(await createNonce());
    fake.state.accounts[account.address.toLowerCase()] = { code, accepts: () => false };
    expect(await verifySignIn(message, signature, HOST)).toBeNull();
  });

  it("refuses a retired key when the account can't check signatures at all", async () => {
    const { account, message, signature } = await sign(await createNonce());
    fake.state.accounts[account.address.toLowerCase()] = { code: `0xef0101${DELEGATE}` };
    expect(await verifySignIn(message, signature, HOST)).toBeNull();
  });

  it("lets the account's contract accept a signature of any kind and size", async () => {
    const { account, message } = await sign(await createNonce());
    const address = account.address.toLowerCase();
    // ML-DSA-65 signatures are 3,309 bytes. The bytes mean nothing here: the contract decides.
    const signature = `0x${"ab".repeat(3309)}`;
    fake.state.accounts[address] = {
      code: `0xef0101${DELEGATE}`,
      accepts: (hash, given) => hash === hashMessage(message) && given === signature,
    };
    expect(await verifySignIn(message, signature, HOST)).toBe(address);
  });

  it("signs nobody in while Ethereum can't be asked", async () => {
    const { message, signature } = await sign(await createNonce());
    fake.state.rpcDown = true;
    await expect(verifySignIn(message, signature, HOST)).rejects.toBeInstanceOf(SignInUnavailable);
  });

  it("refuses a message about another chain", async () => {
    const { message, signature } = await sign(await createNonce(), HOST, 137);
    expect(await verifySignIn(message, signature, HOST)).toBeNull();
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

describe("sign-in attempts", () => {
  const ask = (ip: string) =>
    getNonce(new NextRequest("https://nexus.test/", { headers: { "x-forwarded-for": ip } }));

  it("stops one visitor after 20 in a minute, and nobody else", async () => {
    const answers = await Promise.all(Array.from({ length: 25 }, () => ask("203.0.113.7")));
    expect(answers.filter((res) => res.status === 200)).toHaveLength(20);
    expect(answers.filter((res) => res.status === 429)).toHaveLength(5);
    expect((await ask("203.0.113.8")).status).toBe(200);

    await prisma.attempt.updateMany({ data: { resetAt: new Date(0) } });
    expect((await ask("203.0.113.7")).status).toBe(200);
  });

  it("keeps no IP addresses", async () => {
    await ask("203.0.113.7");
    expect(JSON.stringify(await prisma.attempt.findMany())).not.toContain("203.0.113.7");
  });
});

describe("the demo's own sign-in", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "true"));
  afterEach(() => vi.unstubAllEnvs());

  const demo = authOptions.providers.find((p) => p.id === "demo" || p.options?.id === "demo")!;
  const open = (credentials: Record<string, string>, ip = "203.0.113.9") =>
    demo.options.authorize(credentials, { headers: { "x-forwarded-for": ip } });

  it("takes a signature like any wallet's, without asking Ethereum", async () => {
    fake.state.rpcDown = true;
    const { account, message, signature } = await sign(await createNonce());
    const address = account.address.toLowerCase();
    const user = await open({ message, signature });
    expect(user).toMatchObject({ address, isDemo: true });
    expect(await open({ message, signature })).toBeNull();

    // The same wallet as a real one is somebody else, with none of the demo's coins.
    expect((await findOrCreateUser(address)).id).not.toBe(user.id);
  });

  it("refuses to open without a signature", async () => {
    const { message } = await sign(await createNonce());
    expect(await open({ message, signature: "0x00" })).toBeNull();
    expect(await prisma.user.count()).toBe(0);
  });
});
