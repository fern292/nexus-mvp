import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { feedbackFor } from "@/lib/feedback";

/** GET /api/settings: what the settings page shows beyond this device's own choices. */
export const GET = withUser(async (user) =>
  NextResponse.json({ feedback: await feedbackFor(user) })
);
