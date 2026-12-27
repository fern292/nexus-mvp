import { NextRequest, NextResponse } from "next/server";
import { readJson, withUser } from "@/lib/api";
import { noteDrift } from "@/lib/drift";
import { readMix, saveTargets } from "@/lib/targets";

/** GET /api/targets: the share each coin has of everything, and the share you want it to have. */
export const GET = withUser(async (user) => NextResponse.json({ data: await readMix(user.id) }));

/** PUT /api/targets: set the whole mix. Body: { targets: [{ contract, percent }] } */
export const PUT = withUser(async (user, request: NextRequest) => {
  await saveTargets(user.id, (await readJson(request)).targets);
  const data = await readMix(user.id);
  // The page shows what is far off right away, so nobody has to be told about that.
  await noteDrift(user.id, data);
  return NextResponse.json({ data });
});
