import { NextRequest, NextResponse } from "next/server";
import { clampInt, withUser } from "@/lib/api";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";

/**
 * GET /api/dashboard/movers: what each token's 24-hour price change did to the total, in dollars,
 * for the amounts held now. The biggest first, up or down. Query: portfolioId, limit
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const scope = await readScope(user.id, params);
  await refreshPrices(user.id);
  const assets = await prisma.asset.findMany({
    where: { AND: [assetsIn(scope)], valueUsd: { gt: 0 }, change24h: { not: null } },
    select: { contract: true, symbol: true, name: true, valueUsd: true, change24h: true },
  });

  const movers = new Map<
    string,
    { contract: string; symbol: string; name: string; change24h: number; gainUsd: number }
  >();
  for (const { contract, symbol, name, valueUsd, change24h } of assets) {
    const factor = 1 + change24h! / 100;
    if (factor <= 0) continue;
    const mover = movers.get(contract) ?? {
      contract,
      symbol: symbol || name || contract,
      name: name || symbol || contract,
      change24h: change24h!,
      gainUsd: 0,
    };
    mover.gainUsd += valueUsd! - valueUsd! / factor;
    movers.set(contract, mover);
  }
  const data = [...movers.values()]
    .filter((m) => Math.abs(m.gainUsd) >= 0.005)
    .sort((a, b) => Math.abs(b.gainUsd) - Math.abs(a.gainUsd))
    .slice(0, clampInt(params.get("limit"), 8, 1, 20));
  return NextResponse.json({ data });
});
