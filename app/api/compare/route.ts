import { NextRequest, NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { isRival } from "@/lib/compare";
import { comparePortfolio } from "@/lib/compare-portfolio";

/** GET /api/compare?with=sp500: how your purchases did next to the same dollars in a rival. */
export const GET = withUser(async (user, request: NextRequest) => {
  const rival = request.nextUrl.searchParams.get("with");
  const data = await comparePortfolio(user.id, isRival(rival) ? rival : "bitcoin");
  return NextResponse.json({ data });
});
