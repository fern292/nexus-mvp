import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/settings/confirm: Body: { token }
 * Needs no session, because the link may be opened on another device.
 */
export async function POST(request: NextRequest) {
  const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
  try {
    const body = (await request.json().catch(() => null)) as { token?: unknown } | null;
    if (typeof body?.token !== "string") return fail("This link isn't valid");

    const token = createHash("sha256").update(body.token).digest("hex");
    const row = await prisma.verificationToken.findUnique({ where: { token } });
    const match = row?.identifier.match(/^email:([^:]+):(.+)$/);
    if (!row || !match || row.expires < new Date()) {
      return fail("This link has expired or was already used");
    }
    const [, userId, email] = match;

    const taken = await prisma.user.findFirst({ where: { email, id: { not: userId } } });
    if (taken) return fail("Another account already uses this address", 409);

    await prisma.$transaction([
      prisma.verificationToken.delete({ where: { token } }),
      prisma.user.update({ where: { id: userId }, data: { email, emailVerified: new Date() } }),
    ]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[settings] Confirming an email failed:", err);
    return fail("Something went wrong", 500);
  }
}
