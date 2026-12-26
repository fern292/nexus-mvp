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

/**
 * Count an attempt, and say whether it is still within the limit, which is 20 a minute unless said
 * otherwise. Both ways in write to the database before anyone has proved who they are, so one
 * visitor mustn't be able to fill it.
 */
export async function allowAttempt(
  kind: string,
  who: string,
  { max = 20, seconds = 60 } = {}
): Promise<boolean> {
  // Kept as a keyed hash, so the table doesn't turn into a list of visitors.
  const hash = createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "")
    .update(who)
    .digest("hex");
  const now = new Date();
  const resetAt = new Date(now.getTime() + seconds * 1000);
  const [{ count }] = await prisma.$queryRaw<[{ count: number }]>`
    INSERT INTO "Attempt" ("key", "count", "resetAt") VALUES (${`${kind}:${hash}`}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "Attempt"."resetAt" < ${now} THEN 1 ELSE "Attempt"."count" + 1 END,
      "resetAt" = CASE WHEN "Attempt"."resetAt" < ${now} THEN ${resetAt} ELSE "Attempt"."resetAt" END
    RETURNING "count"`;
  return count <= max;
}
