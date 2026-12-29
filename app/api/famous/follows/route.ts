import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

/** GET /api/famous/follows: which ones someone follows, and from how many dollars. */
export const GET = withUser(async ({ id: userId }) => {
  const follows = await prisma.famousFollow.findMany({ where: { userId } });
  return NextResponse.json({
    data: Object.fromEntries(follows.map((f) => [f.famousId, f.minUsd])),
  });
});
