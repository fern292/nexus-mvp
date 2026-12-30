import { NextRequest } from "next/server";
import { ApiError, readYear, withUser } from "@/lib/api";
import { DOLLARS, readCurrency } from "@/lib/currency";
import { listTrades } from "@/lib/purchases";
import { allowAttempt } from "@/lib/rate-limit";
import {
  writeAverageReport,
  writeFrenchReport,
  writeLotReport,
  writeSpreadsheet,
  writeTaxReport,
  writeUkReport,
} from "@/lib/spreadsheet";
import { isLotMethod, METHOD_CURRENCY, nameTaxYear, readMethod } from "@/lib/tax-report";
import { writeCsv } from "@/lib/trade-table";

const TYPES = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv; charset=utf-8",
};

/**
 * GET /api/export: a file to keep. ?as=xlsx has everything, on a sheet each for holdings,
 * purchases and sales, and sales by year. ?as=csv has only the purchases and sales, and can be
 * imported again. ?as=tax&year=2026 has what was sold that year, for US taxes,
 * with &method=average for countries that count the average cost, and with &method=uk for the tax
 * year that began in that one in the United Kingdom. The other countries in TAX_METHODS go by their
 * rules, always in their own money. &currency=EUR has any of them in euros, at the rate of each day.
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
    const currency = readCurrency(params.get("currency") ?? undefined);
    const ending = currency === DOLLARS.code ? "" : `-${currency.toLowerCase()}`;
    const method = readMethod(params.get("method"));
    if (method === "uk") {
      const { year, file } = await writeUkReport(user.id, readYear(params), currency);
      const name = nameTaxYear(year, method).replace("/", "-");
      return send(new Uint8Array(file), `folioheron-uk-taxes-${name}${ending}.xlsx`);
    }
    if (isLotMethod(method)) {
      const { year, file } = await writeLotReport(user.id, readYear(params), method);
      const name = nameTaxYear(year, method).replace("–", "-");
      return send(new Uint8Array(file), `folioheron-${method}-taxes-${name}.xlsx`);
    }
    if (method === "france") {
      const { year, file } = await writeFrenchReport(user.id, readYear(params));
      return send(new Uint8Array(file), `folioheron-france-taxes-${year}.xlsx`);
    }
    if (method === "brazil") {
      const { year, file } = await writeAverageReport(
        user.id,
        readYear(params),
        METHOD_CURRENCY.brazil,
        method
      );
      return send(new Uint8Array(file), `folioheron-brazil-taxes-${year}.xlsx`);
    }
    if (method === "average") {
      const { year, file } = await writeAverageReport(user.id, readYear(params), currency);
      return send(new Uint8Array(file), `folioheron-average-cost-${year}${ending}.xlsx`);
    }
    const { year, file } = await writeTaxReport(user.id, readYear(params), currency);
    const name = ending ? `folioheron-taxes-${year}${ending}` : `folioheron-us-taxes-${year}`;
    return send(new Uint8Array(file), `${name}.xlsx`);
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
