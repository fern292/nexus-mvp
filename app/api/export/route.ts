import { NextRequest } from "next/server";
import { ApiError, withUser } from "@/lib/api";
import { listTrades } from "@/lib/purchases";
import { allowAttempt } from "@/lib/rate-limit";
import { writeSpreadsheet } from "@/lib/spreadsheet";
import { writeCsv } from "@/lib/trade-table";

const TYPES = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv; charset=utf-8",
};

/**
 * GET /api/export: a file to keep. ?as=xlsx has everything, on a sheet each for holdings,
 * purchases and sales, and sales by year. ?as=csv has only the purchases and sales, and can be
 * imported again.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("export", user.id))) {
    throw new ApiError(429, "That's a lot of downloads. Wait a minute.");
  }
  const as = request.nextUrl.searchParams.get("as") === "csv" ? "csv" : "xlsx";
  const body =
    as === "csv"
      ? writeCsv(await listTrades(user.id))
      : new Uint8Array(await writeSpreadsheet(user.id));
  const name = `nexus-${new Date().toISOString().slice(0, 10)}.${as}`;
  return new Response(body, {
    headers: {
      "Content-Type": TYPES[as],
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
});
