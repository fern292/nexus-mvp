import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { clampInt, withUser } from "@/lib/api";
import { readGains } from "@/lib/gains";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";

const SORT_FIELDS = ["valueUsd", "change24h", "name", "lastUpdated", "createdAt"] as const;

/**
 * GET /api/assets: what the current user tracks, read from wallets and typed in by hand.
 *
 * Query: portfolioId, walletId ("typed" for tokens added by hand), search, sort (valueUsd, change24h, name, lastUpdated, createdAt),
 * order (asc, desc), page (from 1), limit (up to 100)
 */
export const GET = withUser(async (user, request: NextRequest) => {
  const params = request.nextUrl.searchParams;
  const scope = await readScope(user.id, params);
  await refreshPrices(user.id);

  const search = params.get("search")?.trim();
  const walletId = params.get("walletId");
  const where: Prisma.AssetWhereInput = {
    AND: [assetsIn(scope)],
    balance: { not: "0" },
    ...(walletId ? { walletId: walletId === "typed" ? null : walletId } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { symbol: { contains: search, mode: "insensitive" } },
            { contract: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const sort = SORT_FIELDS.find((f) => f === params.get("sort")) ?? "valueUsd";
  const order = params.get("order") === "asc" ? "asc" : "desc";
  const nullable = sort === "valueUsd" || sort === "change24h" || sort === "name";
  const page = clampInt(params.get("page"), 1, 1, 10_000);
  const limit = clampInt(params.get("limit"), 50, 1, 100);

  const [assets, total, { gainOf }] = await Promise.all([
    prisma.asset.findMany({
      where,
      orderBy: [{ [sort]: nullable ? { sort: order, nulls: "last" } : order }, { id: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: {
        wallet: { select: { id: true, address: true, label: true, ensName: true } },
        portfolio: { select: { id: true, name: true } },
      },
    }),
    prisma.asset.count({ where }),
    readGains(user.id),
  ]);

  return NextResponse.json({
    data: assets.map((asset) => ({ ...asset, gain: gainOf(asset) })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});
