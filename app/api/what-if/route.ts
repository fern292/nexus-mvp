import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { listSellable } from "@/lib/sellable";

/** GET /api/what-if: what could be sold now, with what each part of it had cost. */
export const GET = withUser(async (user) =>
  NextResponse.json({ data: await listSellable(user.id) })
);
