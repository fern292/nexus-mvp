import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { addMoves, listMoves, removeMoves } from "@/lib/moves";

/** GET /api/moves: coins you moved between wallets and exchanges, the latest first */
export const GET = withUser(async (user) => NextResponse.json({ data: await listMoves(user.id) }));

/**
 * POST /api/moves: write down that coins were moved. It changes no amounts, only which purchase
 * the tax report takes for a sale.
 * Body: { moves: [{ contract, day: "2026-03-14", amount, from, to }] }
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const { moves } = await readJson(request);
  return NextResponse.json({ data: await addMoves(user.id, moves) }, { status: 201 });
});

/** DELETE /api/moves: take back several at once, such as those of an import. Body: { ids } */
export const DELETE = withUser(async (user, request: NextRequest) => {
  const { ids } = await readJson(request);
  const count = await removeMoves(user.id, Array.isArray(ids) ? ids.map(String) : []);
  return NextResponse.json({ data: { count } });
});
