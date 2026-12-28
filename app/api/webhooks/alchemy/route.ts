import { NextRequest, NextResponse } from "next/server";
import { allowAttempt } from "@/lib/rate-limit";
import { runAfter } from "@/lib/run-after";
import { isSigned, readEvent, syncMoved, walletEventsEnabled } from "@/lib/wallet-events";
import { logError } from "@/lib/log";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_LENGTH = 1_000_000;
const HOUR_SECONDS = 60 * 60;

const say = (status: number, text: string) => NextResponse.json({ status: text }, { status });

/** POST /api/webhooks/alchemy: Alchemy says that something moved in a wallet. Signed by them. */
export async function POST(request: NextRequest) {
  if (!walletEventsEnabled()) return say(404, "not set up");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_LENGTH) return say(413, "too long");
  const body = await request.text();
  if (body.length > MAX_LENGTH) return say(413, "too long");
  try {
    const signature = request.headers.get("x-alchemy-signature");
    if (!(await isSigned(body, signature))) return say(401, "not signed");
  } catch (err) {
    logError("[webhook]", err);
    return say(503, "try again");
  }

  const event = readEvent(body);
  if (!event || event.addresses.length === 0) return say(200, "nothing to do");
  try {
    // The same message can come twice, or be sent again by someone who got hold of it.
    const isNew = await allowAttempt("webhook", event.id, { max: 1, seconds: HOUR_SECONDS });
    if (!isNew) return say(200, "known");
  } catch (err) {
    logError("[webhook]", err);
    // Alchemy tries again after this.
    return say(503, "try again");
  }
  runAfter(() => syncMoved(event.addresses));
  return say(200, "ok");
}
