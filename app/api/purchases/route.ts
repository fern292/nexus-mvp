import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { findCoin } from "@/lib/market";
import { addPurchase, listTrades, removePurchases } from "@/lib/purchases";

/** GET /api/purchases: everything you bought and sold, of every coin, the latest first */
export const GET = withUser(async (user) => NextResponse.json({ data: await listTrades(user.id) }));

/** DELETE /api/purchases: take back several at once, such as an import. Body: { ids } */
export const DELETE = withUser(async (user, request: NextRequest) => {
  const { ids } = await readJson(request);
  const count = await removePurchases(user.id, Array.isArray(ids) ? ids.map(String) : []);
  return NextResponse.json({ data: { count } });
});

/**
 * POST /api/purchases: write down that you bought or sold a coin.
 * Body: { contract, boughtOn: "2026-03-14", amount, paid, currency?, kind?, spentAs?, place? },
 * with paid for all of it, and kind "SELL" for a sale. When the coins were paid with or given away,
 * spentAs is "paid" or "gift", and paid is what they were worth. With the portfolioId of one kept by
 * hand it also changes how much there is in it.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const { contract } = await findCoin(user.id, String(body.contract));
  return NextResponse.json({ data: await addPurchase(user.id, contract, body) }, { status: 201 });
});
