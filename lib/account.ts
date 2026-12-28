import type { CurrentUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { runAfter } from "@/lib/run-after";
import { watchWallets } from "@/lib/wallet-events";

/** Everything someone has in Folioheron hangs on their account, so the database deletes it along. */
export async function deleteAccount({ id, isDemo }: CurrentUser): Promise<void> {
  await prisma.$transaction([
    prisma.feedback.deleteMany({ where: { visitorId: id } }),
    prisma.user.deleteMany({ where: { id } }),
  ]);
  // Alchemy doesn't have to watch their wallets any more.
  if (!isDemo) runAfter(watchWallets);
}
