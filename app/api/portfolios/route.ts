import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { readJson, withUser } from "@/lib/api";
import { addUp, refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { createPortfolio, parsePortfolioName } from "@/lib/tracking";

const held = Prisma.validator<Prisma.AssetFindManyArgs>()({
  where: { balance: { not: "0" } },
  orderBy: [{ valueUsd: { sort: "desc", nulls: "last" } }, { id: "asc" }],
  select: {
    id: true,
    contract: true,
    symbol: true,
    name: true,
    decimals: true,
    balance: true,
    priceUsd: true,
    valueUsd: true,
    change24h: true,
  },
});

/** GET /api/portfolios: the current user's portfolios, what is in each and what it is worth. */
export const GET = withUser(async (user) => {
  await refreshPrices(user.id);
  const portfolios = await prisma.portfolio.findMany({
    where: { userId: user.id },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      assets: held,
      wallets: {
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        include: { assets: held, _count: { select: { portfolios: true } } },
      },
    },
  });

  return NextResponse.json({
    data: portfolios.map(({ id, name, isSynced, assets, wallets }) => ({
      id,
      name,
      isSynced,
      ...addUp(isSynced ? wallets.flatMap((w) => w.assets) : assets),
      wallets: wallets.map((w) => ({
        id: w.id,
        address: w.address,
        ensName: w.ensName,
        label: w.label,
        valueUsd: addUp(w.assets).totalUsd,
        isElsewhere: w._count.portfolios > 1,
      })),
      typedCount: assets.length,
    })),
  });
});

/** POST /api/portfolios: Body: { name } */
export const POST = withUser(async (user, request: NextRequest) => {
  const { name } = await readJson(request);
  const portfolio = await createPortfolio(user.id, parsePortfolioName(name));
  return NextResponse.json({ data: { id: portfolio.id, name: portfolio.name } }, { status: 201 });
});
