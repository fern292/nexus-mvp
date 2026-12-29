import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { findCoin } from "@/lib/market";
import { listNotes, saveNote } from "@/lib/notes";

/** GET /api/notes: every note you wrote, with the day you want to be reminded of it, if any */
export const GET = withUser(async (user) => NextResponse.json({ data: await listNotes(user.id) }));

/** PUT /api/notes: write a note about a coin, or delete it. Body: { contract, text, remindAt? } */
export const PUT = withUser(async (user, request: NextRequest) => {
  const body = await readJson(request);
  const { contract } = await findCoin(user.id, String(body.contract));
  return NextResponse.json({ data: { note: await saveNote(user.id, contract, body) } });
});
