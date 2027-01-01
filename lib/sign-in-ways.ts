import { ApiError } from "@/lib/api-error";
import type { CurrentUser } from "@/lib/api";
import type { JoinOffer } from "@/lib/client-api";
import { checkCode, readEmail } from "@/lib/email-code";
import { offerToJoin } from "@/lib/join-accounts";
import { keepDemo } from "@/lib/keep-demo";
import { takeSnapshot } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { runAfter } from "@/lib/run-after";
import { verifySignIn } from "@/lib/siwe";
import { watchWallets } from "@/lib/wallet-events";

/** What someone sends to show that an email address or a wallet is theirs. */
export type Proof =
  | { kind: "email"; email: unknown; code: unknown }
  | { kind: "wallet"; message: string; signature: string; host: string };

const TAKEN = {
  email: "That email address already has an account of its own. Sign in with it to use that one.",
  wallet: "That wallet already has an account of its own. Sign in with it to use that one.",
};

function refuseDemo(user: CurrentUser) {
  if (user.isDemo) throw new ApiError(403, "Add your email address to keep this demo first.");
}

/** What was waiting for a demo to become an account of its own. */
export function startAnew(userId: string) {
  runAfter(() => takeSnapshot(userId));
  runAfter(watchWallets);
}

/**
 * Add a way in to an account, or replace the one of that kind. When it opens another account, that
 * one can be joined to this one, which the answer says how. Nothing has changed then.
 */
export async function addWayIn(
  user: CurrentUser,
  proof: Proof,
  wantsNews = false
): Promise<JoinOffer | null> {
  // A wallet comes later. Until then the demo has a pretend one.
  if (proof.kind === "wallet") refuseDemo(user);
  let data: { email: string } | { signInAddress: string };
  if (proof.kind === "email") {
    const email = readEmail(proof.email);
    if (!email || !(await checkCode(email, proof.code))) {
      throw new ApiError(400, "That code isn't right. Try again.");
    }
    data = { email };
  } else {
    const address = await verifySignIn(proof.message, proof.signature, proof.host);
    if (!address) throw new ApiError(400, "That signature wasn't accepted. Try again.");
    data = { signInAddress: address };
  }
  try {
    await prisma.$transaction(
      async (tx) => {
        // First, as this fails when the address opens another account.
        await tx.user.update({ where: { id: user.id }, data });
        if (user.isDemo) await keepDemo(tx, user.id);
      },
      { maxWait: 10_000, timeout: 30_000 }
    );
    if (user.isDemo) startAnew(user.id);
    return null;
  } catch (err) {
    const isTaken = typeof err === "object" && err && "code" in err && err.code === "P2002";
    if (!isTaken) throw err;
    const way = "email" in data ? data.email : data.signInAddress;
    const offer = await offerToJoin(user.id, proof.kind, way, wantsNews);
    if (!offer) throw new ApiError(409, TAKEN[proof.kind]);
    return offer;
  }
}

/** Take a way in away. The last one stays, as nobody could get back in without it. */
export async function removeWayIn(user: CurrentUser, kind: unknown): Promise<void> {
  refuseDemo(user);
  if (kind !== "email" && kind !== "wallet") throw new ApiError(400, "Say which one to remove");
  // In one step, so that removing both at once can't leave nothing.
  const { count } =
    kind === "email"
      ? await prisma.user.updateMany({
          where: { id: user.id, signInAddress: { not: null } },
          data: { email: null, newsSince: null, alertEmails: null },
        })
      : await prisma.user.updateMany({
          where: { id: user.id, email: { not: null } },
          data: { signInAddress: null },
        });
  if (count === 0) throw new ApiError(400, "That's your only way to sign in, so it has to stay.");
}
