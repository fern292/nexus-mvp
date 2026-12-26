import { NextRequest, NextResponse } from "next/server";
import { isCronRequest, runScheduledCheck } from "@/lib/cron";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET /api/cron/alerts: called by a scheduler with "Authorization: Bearer <CRON_SECRET>".
 * Vercel Cron sends that header by itself when CRON_SECRET is set.
 */
export async function GET(request: NextRequest) {
  if (!isCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { alerts, ...sync } = await runScheduledCheck();
    return NextResponse.json({
      ...sync,
      alertsChecked: alerts.checked,
      alertsTriggered: alerts.triggered.length,
      alertsUnknown: alerts.unknown,
    });
  } catch (err) {
    console.error("[cron] Run failed:", err);
    return NextResponse.json({ error: "Run failed" }, { status: 500 });
  }
}
