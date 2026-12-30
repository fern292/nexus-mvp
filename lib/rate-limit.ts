import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

/**
 * Who is asking. Hosts such as Vercel overwrite this header with the visitor's address. Behind a
 * proxy that passes on whatever it is sent, a visitor could make one up.
 */
export function clientIp(headers: Record<string, unknown> | undefined): string {
  return (
    String(headers?.["x-forwarded-for"] ?? "")
      .split(",")[0]
      .trim() || "unknown"
  );
}

// Kept as a keyed hash, so the table doesn't turn into a list of visitors.
const keyOf = (kind: string, who: string) =>
  `${kind}:${createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(who)
    .digest("hex")}`;

/** Count one more, and say how many there were since the first. After `seconds` it starts again. */
export async function countAttempt(kind: string, who: string, seconds: number): Promise<number> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + seconds * 1000);
  const [{ count }] = await prisma.$queryRaw<[{ count: number }]>`
    INSERT INTO "Attempt" ("key", "count", "resetAt") VALUES (${keyOf(kind, who)}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "Attempt"."resetAt" < ${now} THEN 1 ELSE "Attempt"."count" + 1 END,
      "resetAt" = CASE WHEN "Attempt"."resetAt" < ${now} THEN ${resetAt} ELSE "Attempt"."resetAt" END
    RETURNING "count"`;
  return count;
}

export async function attemptsSoFar(kind: string, who: string): Promise<number> {
  const found = await prisma.attempt.findFirst({
    where: { key: keyOf(kind, who), resetAt: { gte: new Date() } },
  });
  return found?.count ?? 0;
}

/**
 * Count an attempt, and say whether it is still within the limit, which is 20 a minute unless said
 * otherwise. Both ways in write to the database before anyone has proved who they are, so one
 * visitor mustn't be able to fill it.
 */
export const allowAttempt = async (kind: string, who: string, { max = 20, seconds = 60 } = {}) =>
  (await countAttempt(kind, who, seconds)) <= max;
