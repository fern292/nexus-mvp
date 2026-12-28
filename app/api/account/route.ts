import { NextRequest, NextResponse } from "next/server";
import { ApiError, readJson, withUser } from "@/lib/api";
import { deleteAccount } from "@/lib/account";

/** DELETE /api/account: delete the account and everything in it, for good. Body: { confirm: true } */
export const DELETE = withUser(async (user, request: NextRequest) => {
  const { confirm } = await readJson(request);
  if (confirm !== true) throw new ApiError(400, "Confirm that everything should be deleted");
  await deleteAccount(user);
  return NextResponse.json({ status: "deleted" });
});
