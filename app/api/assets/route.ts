import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { clampInt, withUser } from "@/lib/api";
import { readGains } from "@/lib/gains";
import { groupCoins } from "@/lib/group-coins";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { assetsIn, readScope } from "@/lib/scope";

const SORT_FIELDS = ["valueUsd", "change24h", "name", "lastUpdated", "createdAt"] as const;

/**
 * GET /api/assets: what the current user tracks, read from wallets and typed in by hand. Every coin
 * is there once, with all of it together, and `places` says how much is where.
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

  const [assets, { gainOf }] = await Promise.all([
    prisma.asset.findMany({
      where,
      orderBy: [{ [sort]: nullable ? { sort: order, nulls: "last" } : order }, { id: "asc" }],
      include: {
        wallet: { select: { id: true, address: true, label: true, ensName: true } },
        portfolio: { select: { id: true, name: true } },
      },
    }),
    readGains(user.id),
  ]);

  const coins = groupCoins(assets);
  if (sort === "valueUsd") {
    // Several small amounts can be worth more together than one that is larger than each.
    const up = order === "asc" ? 1 : -1;
    coins.sort((a, b) => {
      if (a.valueUsd === null || b.valueUsd === null) {
        return Number(a.valueUsd === null) - Number(b.valueUsd === null);
      }
      return up * (a.valueUsd - b.valueUsd);
    });
  }
  const total = coins.length;
  return NextResponse.json({
    data: coins
      .slice((page - 1) * limit, page * limit)
      .map((coin) => ({ ...coin, gain: gainOf(coin) })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});
