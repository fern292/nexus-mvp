import { NextRequest } from "next/server";
import { ApiError, readYear, withUser } from "@/lib/api";
import { listTrades } from "@/lib/purchases";
import { allowAttempt } from "@/lib/rate-limit";
import { writeAverageReport, writeSpreadsheet, writeTaxReport } from "@/lib/spreadsheet";
import { readMethod } from "@/lib/tax-report";
import { writeCsv } from "@/lib/trade-table";

const TYPES = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv; charset=utf-8",
};

/**
 * GET /api/export: a file to keep. ?as=xlsx has everything, on a sheet each for holdings,
 * purchases and sales, and sales by year. ?as=csv has only the purchases and sales, and can be
 * imported again. ?as=tax&year=2026 has what was sold that year, for US taxes,
 * and with &method=average for countries that count the average cost.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("export", user.id))) {
    throw new ApiError(429, "That's a lot of downloads. Wait a minute.");
  }
  const params = request.nextUrl.searchParams;
  const as = params.get("as");
  const today = new Date().toISOString().slice(0, 10);
  if (as === "csv") return send(writeCsv(await listTrades(user.id)), `folioheron-${today}.csv`);
  if (as === "tax") {
    if (readMethod(params.get("method")) === "average") {
      const { year, file } = await writeAverageReport(user.id, readYear(params));
      return send(new Uint8Array(file), `folioheron-average-cost-${year}.xlsx`);
    }
    const { year, file } = await writeTaxReport(user.id, readYear(params));
    return send(new Uint8Array(file), `folioheron-us-taxes-${year}.xlsx`);
  }
  return send(new Uint8Array(await writeSpreadsheet(user.id)), `folioheron-${today}.xlsx`);
});

function send(body: string | Uint8Array<ArrayBuffer>, name: string) {
  return new Response(body, {
    headers: {
      "Content-Type": name.endsWith(".csv") ? TYPES.csv : TYPES.xlsx,
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
