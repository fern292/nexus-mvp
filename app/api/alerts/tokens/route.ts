import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { assetsIn } from "@/lib/scope";

/** GET /api/alerts/tokens: what an alert can watch. Each token once, wherever it is held. */
export const GET = withUser(async (user) => {
  const tokens = await prisma.asset.findMany({
    where: { AND: [assetsIn({ userId: user.id })], balance: { not: "0" } },
    distinct: ["contract"],
    orderBy: [{ contract: "asc" }, { id: "asc" }],
    select: { id: true, name: true, symbol: true, contract: true, priceUsd: true, valueUsd: true },
  });
  tokens.sort((a, b) => (b.valueUsd ?? -1) - (a.valueUsd ?? -1));
  return NextResponse.json({ data: tokens });
});
