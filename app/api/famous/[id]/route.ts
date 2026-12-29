import { NextResponse } from "next/server";
import { FOR_EVERYONE, withVisitor } from "@/lib/api";
import { readFamousOwner } from "@/lib/famous";

export const maxDuration = 60;

/** GET /api/famous/:id: everything one of them holds, and its big moves of the last year. */
export const GET = withVisitor(
  async (_userId, _request: Request, { params }: { params: Promise<{ id: string }> }) =>
    NextResponse.json({ data: await readFamousOwner((await params).id) }, FOR_EVERYONE)
);
