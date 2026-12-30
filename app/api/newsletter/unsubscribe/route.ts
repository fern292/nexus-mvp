import { NextRequest, NextResponse } from "next/server";
import { answering, ApiError } from "@/lib/api";
import { stopEmails } from "@/lib/stop-emails";

/**
 * POST /api/newsletter/unsubscribe?u=...: stop the news or the alerts, whichever the link was for,
 * without signing in. Mail programs ask this
 * too, for their own button. Not on GET, as some of them open every link to look for viruses.
 */
export const POST = (request: NextRequest) =>
  answering(async () => {
    const kind = await stopEmails(request.nextUrl.searchParams.get("u"));
    if (!kind) {
      throw new ApiError(400, "That link isn't complete. You can stop the emails in Settings too.");
    }
    return NextResponse.json({ status: "stopped", kind });
  });
