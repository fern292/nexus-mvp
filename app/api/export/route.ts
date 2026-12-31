import { NextRequest } from "next/server";
import { ApiError, readYear, withUser } from "@/lib/api";
import { readCurrency } from "@/lib/currency";
import { LANGUAGE_COOKIE, readLanguage } from "@/lib/language";
import { listTrades } from "@/lib/purchases";
import { allowAttempt } from "@/lib/rate-limit";
import { writeSpreadsheet } from "@/lib/spreadsheet";
import { writeTaxFile } from "@/lib/tax-file";
import { readMethod } from "@/lib/tax-report";
import { writeCsv } from "@/lib/trade-table";
import { writeFolder } from "@/lib/write-folder";

const TYPES = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv; charset=utf-8",
  zip: "application/zip",
};

/**
 * GET /api/export: a file to keep. ?as=xlsx has everything, on a sheet each for holdings,
 * purchases and sales, and sales by year. ?as=csv has only the purchases and sales, and can be
 * imported again. ?as=tax&year=2026 has what was sold that year, for US taxes,
 * with &method=average for countries that count the average cost, and with &method=uk for the tax
 * year that began in that one in the United Kingdom. The other countries in TAX_METHODS go by their
 * rules, always in their own money. &currency=EUR has any of them in euros, at the rate of each day.
 * ?as=accountant takes the same and has that report, all purchases and sales, and a page about them.
 */
export const GET = withUser(async (user, request: NextRequest) => {
  if (!(await allowAttempt("export", user.id))) {
    throw new ApiError(429, "That's a lot of downloads. Wait a minute.");
  }
  const params = request.nextUrl.searchParams;
  const as = params.get("as");
  const today = new Date().toISOString().slice(0, 10);
  if (as === "csv") return send(writeCsv(await listTrades(user.id)), `folioheron-${today}.csv`);
  if (as === "tax" || as === "accountant") {
    const currency = readCurrency(params.get("currency") ?? undefined);
    const method = readMethod(params.get("method"));
    const year = readYear(params);
    const chosen = request.cookies.get(LANGUAGE_COOKIE)?.value;
    const language = readLanguage(chosen, request.headers.get("accept-language"));
    const { file, name } =
      as === "tax"
        ? await writeTaxFile(user.id, year, method, currency)
        : await writeFolder(user.id, year, method, currency, language);
    return send(file, name);
  }
  return send(new Uint8Array(await writeSpreadsheet(user.id)), `folioheron-${today}.xlsx`);
});

function send(body: string | Uint8Array<ArrayBuffer>, name: string) {
  return new Response(body, {
    headers: {
      "Content-Type": TYPES[name.split(".").pop() as keyof typeof TYPES],
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
