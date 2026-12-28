import { NextResponse } from "next/server";
import { withUser } from "@/lib/api";
import { removeMove } from "@/lib/moves";

/** DELETE /api/moves/[id] */
export const DELETE = withUser(
  async (user, _request: Request, { params }: { params: Promise<{ id: string }> }) => {
    await removeMove(user.id, (await params).id);
    return NextResponse.json({ success: true });
  }
);
