import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { findCoin } from "@/lib/market";
import { saveNote } from "@/lib/notes";

/** PUT /api/notes: write a note about a coin, or delete it. Body: { contract, text, remindAt? } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const { contract } = await findCoin(user.id, String(body.contract));
  return NextResponse.json({ data: { note: await saveNote(user.id, contract, body) } });
});
