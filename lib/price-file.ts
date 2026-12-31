import writeExcelFile from "write-excel-file/node";
import { ApiError } from "@/lib/api-error";
import { yearsBefore } from "@/lib/had-bought";
import { DAY_MS } from "@/lib/history";
import { daysBefore } from "@/lib/price-moves";
import { getDailyPrices } from "@/lib/prices";

/** As far back as the price service is asked. */
export const FILE_YEARS = 10;

/** A coin's name as part of the name of a file. */
export const fileName = (symbol: string) =>
  symbol
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30) || "coin";

/**
 * What a coin cost on every day that is known, the latest first, as a spreadsheet.
 * `words` are the headings of its two columns, a note above them, and the name of the sheet.
 */
export async function writePrices(
  contract: string,
  words: { day: string; price: string; note: string; sheet: string }
): Promise<Uint8Array<ArrayBuffer>> {
  const today = new Date().toISOString().slice(0, 10);
  const span = Math.round(
    (Date.parse(today) - Date.parse(yearsBefore(today, FILE_YEARS))) / DAY_MS
  );
  const days = daysBefore(span).reverse();
  const prices = await getDailyPrices(contract, days);
  const known = days.flatMap((day) => {
    const usd = prices.get(day);
    return usd === undefined ? [] : [{ day, usd }];
  });
  if (known.length === 0) throw new ApiError(404, "Nobody recorded prices for this coin.");
  const bold = (value: string) => ({
    value,
    fontWeight: "bold" as const,
    backgroundColor: "#DCE6F5",
  });
  const file = await writeExcelFile([
    {
      // Excel takes no more than 31 letters, and not all signs.
      sheet: words.sheet.replace(/[\\/?*[\]:']/g, " ").slice(0, 31),
      stickyRowsCount: 1,
      columns: [{ width: 14 }, { width: 22 }, { width: 70 }],
      data: [
        [bold(words.day), bold(words.price), { value: words.note, type: String }],
        ...known.map(({ day, usd }) => [
          { value: new Date(`${day}T00:00:00Z`), type: Date, format: "yyyy-mm-dd" },
          { value: usd, type: Number, format: "#,##0.00########" },
        ]),
      ],
    },
  ]).toBuffer();
  return new Uint8Array(file);
}
