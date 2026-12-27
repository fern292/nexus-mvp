import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { listPicks, removeImported, setWatched } from "@/lib/market";

/** GET /api/market/picks: the coins someone watches or added. */
export const GET = withUser(async (user) => NextResponse.json({ data: await listPicks(user.id) }));

/** PUT /api/market/picks: Body: { contract, isWatched } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const { contract, isWatched } = await readJson(request);
  if (typeof contract !== "string" || typeof isWatched !== "boolean") {
    throw new ApiError(400, "Pick a coin");
  }
  await setWatched(user.id, contract, isWatched);
  return NextResponse.json({ success: true });
});

/** DELETE /api/market/picks?contract=: take out a coin that was added by its address. */
export const DELETE = withUser(async (user, request: NextRequest) => {
  await removeImported(user.id, request.nextUrl.searchParams.get("contract") ?? "");
  return NextResponse.json({ success: true });
});
