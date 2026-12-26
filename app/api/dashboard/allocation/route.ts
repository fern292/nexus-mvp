import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { formatAddress } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";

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

/**
 * GET /api/dashboard/allocation: value split by token, and by where it is: a wallet, or a
 * portfolio kept by hand. Query: portfolioId
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const scope = await readScope(user.id, request.nextUrl.searchParams);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn(scope)], valueUsd: { gt: 0 } },
    select: {
      contract: true,
      symbol: true,
      valueUsd: true,
      wallet: { select: { id: true, address: true, label: true, ensName: true } },
      portfolio: { select: { id: true, name: true } },
    },
  });

  const byToken = new Map<string, Slice>();
  const bySource = new Map<string, Slice>();
  const add = (map: Map<string, Slice>, key: string, name: string, value: number) => {
    const slice = map.get(key) ?? { name, valueUsd: 0 };
    slice.valueUsd += value;
    map.set(key, slice);
  };
  for (const { contract, symbol, valueUsd, wallet, portfolio } of assets) {
    add(byToken, contract, symbol || formatAddress(contract), valueUsd!);
    if (wallet) {
      const walletName = wallet.label || wallet.ensName || formatAddress(wallet.address);
      add(bySource, wallet.id, walletName, valueUsd!);
    } else if (portfolio) {
      add(bySource, portfolio.id, `${portfolio.name} (by hand)`, valueUsd!);
    }
  }

  return NextResponse.json({ byToken: toSlices(byToken), bySource: toSlices(bySource) });
});
