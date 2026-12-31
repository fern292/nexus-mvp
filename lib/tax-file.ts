import {
  writeAverageReport,
  writeFrenchReport,
  writeLotReport,
  writeTaxReport,
  writeUkReport,
} from "@/lib/spreadsheet";
import { DOLLARS } from "@/lib/currency";
import { isLotMethod, METHOD_CURRENCY, nameTaxYear, type TaxMethod } from "@/lib/tax-report";

export interface NamedFile {
  name: string;
  file: Uint8Array<ArrayBuffer>;
}

/** The tax report of a year for Excel, by the rules of a country, and what to call it. */
export async function writeTaxFile(
  userId: string,
  wanted: number | null,
  method: TaxMethod,
  currency: string
): Promise<NamedFile> {
  const ending = currency === DOLLARS.code ? "" : `-${currency.toLowerCase()}`;
  const named = (name: string, file: Buffer) => ({
    name: `folioheron-${name}.xlsx`,
    file: new Uint8Array(file),
  });
  if (method === "uk") {
    const { year, file } = await writeUkReport(userId, wanted, currency);
    return named(`uk-taxes-${nameTaxYear(year, method).replace("/", "-")}${ending}`, file);
  }
  if (isLotMethod(method)) {
    const { year, file } = await writeLotReport(userId, wanted, method);
    return named(`${method}-taxes-${nameTaxYear(year, method).replace("–", "-")}`, file);
  }
  if (method === "france") {
    const { year, file } = await writeFrenchReport(userId, wanted);
    return named(`france-taxes-${year}`, file);
  }
  if (method === "brazil") {
    const { year, file } = await writeAverageReport(userId, wanted, METHOD_CURRENCY.brazil, method);
    return named(`brazil-taxes-${year}`, file);
  }
  if (method === "average") {
    const { year, file } = await writeAverageReport(userId, wanted, currency);
    return named(`average-cost-${year}${ending}`, file);
  }
  const { year, file } = await writeTaxReport(userId, wanted, currency);
  return named(ending ? `taxes-${year}${ending}` : `us-taxes-${year}`, file);
}
