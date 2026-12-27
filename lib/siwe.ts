import { generateNonce, SiweMessage } from "siwe";
import { getAddress, isHex, verifyMessage, type Address, type Hex } from "viem";
import { mainnet } from "viem/chains";
import { isSignedBy } from "@/lib/chain";
import { prisma } from "@/lib/prisma";

const NONCE_ID = "siwe-nonce";
const NONCE_TTL_MS = 5 * 60 * 1000;

/** Nonces live in the database because serverless instances don't share memory. */
export async function createNonce(): Promise<string> {
  const nonce = generateNonce();
  await prisma.verificationToken.deleteMany({
    where: { identifier: NONCE_ID, expires: { lt: new Date() } },
  });
  await prisma.verificationToken.create({
    data: { identifier: NONCE_ID, token: nonce, expires: new Date(Date.now() + NONCE_TTL_MS) },
  });
  return nonce;
}

/** True exactly once per nonce: the delete is what claims it. */
async function consumeNonce(nonce: string): Promise<boolean> {
  const { count } = await prisma.verificationToken.deleteMany({
    where: { identifier: NONCE_ID, token: nonce, expires: { gt: new Date() } },
  });
  return count === 1;
}

/** Ethereum couldn't be asked about the account. The message is shown to the person signing in. */
export class SignInUnavailable extends Error {
  constructor() {
    super("Ethereum didn't answer, so your wallet couldn't be checked. Try again in a minute.");
  }
}

function parse(message: string): SiweMessage | null {
  try {
    return new SiweMessage(message);
  } catch {
    return null;
  }
}

/**
 * For a demo wallet, which was made up in the visitor's browser a moment ago. Ethereum has nothing
 * to say about it, so the demo also opens when Ethereum can't be reached.
 */
export const isSignedByKey = (address: Address, message: string, signature: Hex) =>
  verifyMessage({ address, message, signature }).catch(() => false);

/**
 * Check a signed "Sign in with Ethereum" message. Returns the lower-case address, or null when
 * the signature is wrong, the message was meant for another site, or the nonce was already used.
 *
 * Signatures are never stored or logged: anyone who has one can work out the account's public
 * key, which is what a quantum computer would need to find the private one.
 */
export async function verifySignIn(
  message: string,
  signature: string,
  expectedHost: string,
  check = isSignedBy
): Promise<string | null> {
  const siwe = parse(message);
  if (!siwe || !isHex(signature)) return null;
  // The account is looked up on Ethereum mainnet, so the message has to be about that chain.
  if (siwe.domain !== expectedHost || siwe.chainId !== mainnet.id) return null;
  const now = Date.now();
  if (siwe.expirationTime && now >= Date.parse(siwe.expirationTime)) return null;
  if (siwe.notBefore && now < Date.parse(siwe.notBefore)) return null;
  if (!(await consumeNonce(siwe.nonce))) return null;

  const address = getAddress(siwe.address);
  const signed = await check(address, message, signature).catch((err) => {
    console.error("[auth] Reading the account failed:", err instanceof Error ? err.name : "");
    throw new SignInUnavailable();
  });
  return signed ? address.toLowerCase() : null;
}
