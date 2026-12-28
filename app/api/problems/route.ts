import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { LAST_CHECK } from "@/lib/cron";
import { clean } from "@/lib/describe-error";
import { requireOwner } from "@/lib/feedback";
import { prisma } from "@/lib/prisma";
import { explain, recordProblem } from "@/lib/problems";
import { allowAttempt } from "@/lib/rate-limit";

/** GET /api/problems: what went wrong lately, and when the last regular check ran. Owner only. */
export const GET = withUser(async (user) => {
  requireOwner(user);
  const [problems, check] = await Promise.all([
    prisma.problem.findMany({ orderBy: { lastAt: "desc" }, take: 100 }),
    prisma.marketData.findUnique({ where: { key: LAST_CHECK }, select: { fetchedAt: true } }),
  ]);
  return NextResponse.json({
    data: problems.map(({ key, what, detail, count, since, lastAt }) => ({
      key,
      title: explain(what),
      detail: `${what} ${detail}`,
      count,
      since,
      lastAt,
    })),
    lastCheckAt: check?.fetchedAt ?? null,
  });
});

/** POST /api/problems: a page broke in someone's browser. Body: { message, page } */
export const POST = withUser(async (user, request: NextRequest) => {
  const { message, page } = await readJson(request);
  if (typeof message !== "string") throw new ApiError(400, "Say what went wrong");
  if (await allowAttempt("problem", user.id, { max: 5, seconds: 60 * 60 })) {
    // Only which kind of page. The rest of an address can say which coin or portfolio it was.
    const kind = String(page).match(/^\/[a-z-]{0,30}/)?.[0] ?? "/";
    recordProblem("[browser]", clean(`Error on ${kind}: ${message.slice(0, 1000)}`));
  }
  return NextResponse.json({ status: "noted" }, { status: 201 });
});

/** DELETE /api/problems: clear the list. Owner only. */
export const DELETE = withUser(async (user) => {
  requireOwner(user);
  await prisma.problem.deleteMany();
  return NextResponse.json({ status: "cleared" });
});
