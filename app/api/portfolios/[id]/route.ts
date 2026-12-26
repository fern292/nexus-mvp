import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { takeSnapshot } from "@/lib/portfolio";
import { findPortfolio } from "@/lib/scope";
import { deletePortfolio, parsePortfolioName, renamePortfolio, setSynced } from "@/lib/tracking";

type Context = { params: Promise<{ id: string }> };

/**
 * PUT /api/portfolios/[id]: Body: { name } to rename it, or { isSynced } to show what its wallets
 * hold (true) or what was typed in by hand (false).
 */
export const PUT = withUser(async (user, request: NextRequest, { params }: Context) => {
  const { id } = await findPortfolio(user.id, (await params).id);
  const { name, isSynced } = await readJson(request);
  if (typeof isSynced === "boolean") {
    await setSynced(user.id, id, isSynced);
    await takeSnapshot(user.id);
  }
  if (name !== undefined) await renamePortfolio(user.id, id, parsePortfolioName(name));
  return NextResponse.json({ success: true });
});

/** DELETE /api/portfolios/[id]: with its typed-in tokens and the wallets no other one has. */
export const DELETE = withUser(async (user, _request: NextRequest, { params }: Context) => {
  const { id } = await findPortfolio(user.id, (await params).id);
  await deletePortfolio(user.id, id);
  await takeSnapshot(user.id);
  return NextResponse.json({ success: true });
});
