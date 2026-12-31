import { strToU8, zipSync } from "fflate";
import { README_FILE, writeReadme } from "@/lib/accountant";
import { makeTr, type Language } from "@/lib/language";
import { readTaxReport } from "@/lib/purchases";
import { readGaps } from "@/lib/read-gaps";
import { writeTrades } from "@/lib/spreadsheet";
import { type NamedFile, writeTaxFile } from "@/lib/tax-file";
import { nameTaxYear, type TaxMethod } from "@/lib/tax-report";
import { wordsOf } from "@/lib/words";

const TRADES_FILE = "3-all-purchases-and-sales.xlsx";

/** Everything an accountant needs for one tax year, in one file. */
export async function writeFolder(
  userId: string,
  wanted: number | null,
  method: TaxMethod,
  currency: string,
  language: Language
): Promise<NamedFile> {
  const [report, tax, trades, { gaps }] = await Promise.all([
    readTaxReport(userId, wanted, method, currency),
    writeTaxFile(userId, wanted, method, currency),
    writeTrades(userId),
    readGaps(userId),
  ]);
  const taxFile = `2-${tax.name}`;
  const readme = writeReadme({
    tr: makeTr(language, wordsOf(language)),
    ...{ report, method, gaps, taxFile },
    tradesFile: TRADES_FILE,
    today: new Date().toISOString().slice(0, 10),
  });
  const year = nameTaxYear(report.year, method).replace(/[/–]/, "-");
  return {
    name: `folioheron-for-accountant-${year}.zip`,
    file: zipSync({
      [README_FILE]: strToU8(readme),
      // Excel files are zipped already.
      [taxFile]: [tax.file, { level: 0 }],
      [TRADES_FILE]: [new Uint8Array(trades), { level: 0 }],
    }),
  };
}
