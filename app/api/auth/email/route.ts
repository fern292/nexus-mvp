import { NextRequest, NextResponse } from "next/server";
import { answering, ApiError, readJson } from "@/lib/api";
import { emailEnabled } from "@/lib/email";
import { sendCode } from "@/lib/email-code";
import { getTr } from "@/lib/language-server";
import { clientIp } from "@/lib/rate-limit";

/**
 * POST /api/auth/email: send a code to sign in with. Body: { email }. The answer is the same
 * whether there is an account or not.
 */
export const POST = (request: NextRequest) =>
  answering(async () => {
    if (!emailEnabled()) throw new ApiError(404, "Not found");
    const { email } = await readJson(request);
    const ip = clientIp({ "x-forwarded-for": request.headers.get("x-forwarded-for") });
    await sendCode(email, ip, await getTr());
    return NextResponse.json({ status: "sent" });
  });
