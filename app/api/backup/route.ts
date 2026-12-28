import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { makeBackup, readBackup, restoreBackup, summarize } from "@/lib/backup";
import { allowAttempt } from "@/lib/rate-limit";

export const maxDuration = 60;

/** GET /api/backup: everything someone put in, as a file. Folioheron keeps no copy of it. */
export const GET = withUser(async (user) => {
  if (!(await allowAttempt("export", user.id))) {
    throw new ApiError(429, "That's a lot of downloads. Wait a minute.");
  }
  const backup = await makeBackup(user);
  return new Response(JSON.stringify(backup), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="folioheron-backup-${backup.madeAt.slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
});

/**
 * POST /api/backup: Body: { backup, replace? }. Says what is in a file, and with `replace` puts it
 * in place of everything there is now.
 */
export const POST = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("restore", user.id, { max: 10, seconds: 10 * 60 }))) {
    throw new ApiError(429, "That's a lot of backups. Wait ten minutes.");
  }
  const { backup: file, replace } = await readJson(request);
  const backup = readBackup(file, user);
  if (replace === true) await restoreBackup(user, backup);
  return NextResponse.json({ data: { ...summarize(backup), isRestored: replace === true } });
});
