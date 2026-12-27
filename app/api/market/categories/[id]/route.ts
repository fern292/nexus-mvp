import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { readCategory } from "@/lib/category-coins";

/** GET /api/market/categories/:id: the ids of the coins in it. */
export const GET = withUser(
  async (_user, _request: NextRequest, { params }: { params: Promise<{ id: string }> }) =>
    NextResponse.json({ data: await readCategory((await params).id) })
);
