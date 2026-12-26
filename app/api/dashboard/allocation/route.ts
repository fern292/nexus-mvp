import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { formatAddress } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const MAX_SLICES = 6;

interface Slice {
  name: string;
  valueUsd: number;
}

function toSlices(totals: Map<string, Slice>): Slice[] {
  const sorted = Array.from(totals.values())
    .filter((s) => s.valueUsd > 0)
    .sort((a, b) => b.valueUsd - a.valueUsd);
  if (sorted.length <= MAX_SLICES) return sorted;
  const rest = sorted.slice(MAX_SLICES - 1);
  return [
    ...sorted.slice(0, MAX_SLICES - 1),
    { name: "Other", valueUsd: rest.reduce((sum, s) => sum + s.valueUsd, 0) },
  ];
}

/** GET /api/dashboard/allocation: portfolio value split by token and by wallet. */
export const GET = withUser(async (user) => {
  const assets = await prisma.asset.findMany({
    where: { wallet: { userId: user.id }, valueUsd: { gt: 0 } },
    select: {
      contract: true,
      symbol: true,
      valueUsd: true,
      wallet: { select: { id: true, address: true, label: true, ensName: true } },
    },
  });

  const byToken = new Map<string, Slice>();
  const byWallet = new Map<string, Slice>();
  const add = (map: Map<string, Slice>, key: string, name: string, value: number) => {
    const slice = map.get(key) ?? { name, valueUsd: 0 };
    slice.valueUsd += value;
    map.set(key, slice);
  };
  for (const { contract, symbol, valueUsd, wallet } of assets) {
    add(byToken, contract, symbol || formatAddress(contract), valueUsd!);
    const walletName = wallet.label || wallet.ensName || formatAddress(wallet.address);
    add(byWallet, wallet.id, walletName, valueUsd!);
  }

  return NextResponse.json({ byToken: toSlices(byToken), byWallet: toSlices(byWallet) });
});
