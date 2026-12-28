import { after, NextRequest, NextResponse } from "next/server";
import { isCronRequest, runScheduledCheck } from "@/lib/cron";
import { logError } from "@/lib/log";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Schedulers give up after 30 seconds, and count that as a failure. */
const ANSWER_WITHIN_MS = 20_000;

/**
 * GET /api/cron/alerts: called by a scheduler with "Authorization: Bearer <CRON_SECRET>",
 * or SCHEDULER_SECRET. A run that takes long answers 202 and finishes by itself.
 * Vercel Cron sends that header by itself when CRON_SECRET is set.
 */
export async function GET(request: NextRequest) {
  if (!isCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const run = runScheduledCheck();
    // Keeps the server going until the run is over, also when the answer is sent before that.
    after(() => run.catch(() => undefined));
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), ANSWER_WITHIN_MS);
    });
    const result = await Promise.race([run, late]).finally(() => clearTimeout(timer));
    if (!result) {
      run.catch((err) => logError("[cron] Run failed:", err));
      return NextResponse.json({ status: "still running" }, { status: 202 });
    }
    const { alerts, ...sync } = result;
    return NextResponse.json({
      ...sync,
      alertsChecked: alerts.checked,
      alertsTriggered: alerts.triggered.length,
      alertsUnknown: alerts.unknown,
    });
  } catch (err) {
    logError("[cron] Run failed:", err);
    return NextResponse.json({ error: "Run failed" }, { status: 500 });
  }
}
