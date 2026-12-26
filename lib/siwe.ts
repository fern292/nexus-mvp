import { generateNonce, SiweMessage } from "siwe";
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

/**
 * Check a signed "Sign in with Ethereum" message. Returns the lower-case address, or null when
 * the signature is wrong, the message was meant for another site, or the nonce was already used.
 */
export async function verifySignIn(
  message: string,
  signature: string,
  expectedHost: string
): Promise<string | null> {
  try {
    const siwe = new SiweMessage(message);
    const result = await siwe.verify({ signature, domain: expectedHost, nonce: siwe.nonce });
    if (!result.success) return null;
    if (!(await consumeNonce(siwe.nonce))) return null;
    return result.data.address.toLowerCase();
  } catch {
    return null;
  }
}
