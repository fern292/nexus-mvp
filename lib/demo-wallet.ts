import type { Holding } from "@/lib/chain";
import { DEMO_SAVINGS, DEMO_WALLET } from "@/lib/demo";
import { prisma } from "@/lib/prisma";

/** What a demo wallet holds. Null for a real one, which a demo can follow as well. */
export async function readSampleWallet(walletId: string): Promise<Holding[] | null> {
  const sample = await prisma.sampleWallet.findUnique({ where: { walletId } });
  return sample && (sample.holdings as unknown as Holding[]);
}

/** Fill a wallet again that a visitor removed and then added back, if it is one of the demo's. */
export async function refillSampleWallet(
  walletId: string,
  address: string,
  ownAddress: string | null
) {
  const wallet =
    address === ownAddress
      ? DEMO_WALLET
      : address === DEMO_SAVINGS.address
        ? DEMO_SAVINGS
        : undefined;
  if (!wallet) return;
  await prisma.sampleWallet.upsert({
    where: { walletId },
    update: {},
    create: { walletId, holdings: wallet.holdings.map((h) => ({ ...h })) },
  });
}
