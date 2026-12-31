import { nameTrade } from "@/lib/spent";
import { countBrazil } from "@/lib/brazil";
import { countFrance } from "@/lib/france";
import writeExcelFile from "write-excel-file/node";
import { formatAddress, toAmount } from "@/lib/format";
import { readGains } from "@/lib/gains";
import { refreshPrices } from "@/lib/portfolio";
import { countAustralia, countGermany, countIberia, splitByAge } from "@/lib/lot-rules";
import { listMoves } from "@/lib/moves";
import { elsewhere, owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { listTrades, readTaxReport } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";
import { DOLLARS as US_DOLLARS } from "@/lib/currency";
import {
  addUpLots,
  DOLLAR_NOTE,
  type LotMethod,
  METHOD_CURRENCY,
  METHOD_NOTES,
  nameTaxYear,
  RATE_NOTES,
  splitGains,
  TAX_NOTES,
  UK_NOTES,
} from "@/lib/tax-report";
import { salesByYear } from "@/lib/trade-table";

type TaxReport = Awaited<ReturnType<typeof readTaxReport>>;

const DOLLARS = "#,##0.00";
const PRICE = "#,##0.00######";
const COINS = "#,##0.########";

const head = (...names: string[]) =>
  names.map((value) => ({ value, fontWeight: "bold" as const, backgroundColor: "#DCE6F5" }));
const text = (value: string) => ({ value, type: String });
const number = (value: number | null, format: string) =>
  value === null || !Number.isFinite(value) ? null : { value, type: Number, format };
const date = (day: string, format: string) => ({
  value: new Date(`${day}T00:00:00Z`),
  type: Date,
  format,
});
const plain = (amount: number) =>
  amount.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 15 });
const widths = (...sizes: number[]) => sizes.map((width) => ({ width }));

/** Said after a place when the coins aren't simply in it. */
const useNote = ({ contract, lentOn }: { contract: string; lentOn: string | null }) =>
  owedCoin(contract) ? ", borrowed on Aave" : lentOn ? `, lent out on ${lentOn}` : "";

async function listHoldings(userId: string) {
  await refreshPrices(userId);
  const [assets, { gainOf }] = await Promise.all([
    prisma.asset.findMany({
      where: { AND: [assetsIn({ userId })], balance: { not: "0" } },
      orderBy: [{ valueUsd: { sort: "desc", nulls: "last" } }, { id: "asc" }],
      include: {
        wallet: { select: { address: true, label: true, ensName: true } },
        portfolio: { select: { name: true } },
      },
    }),
    readGains(userId),
  ]);
  return assets.map((asset) => {
    const { wallet, portfolio, contract } = asset;
    return {
      name: asset.name || asset.symbol || contract,
      symbol: asset.symbol ?? "",
      place: wallet
        ? [
            wallet.label || wallet.ensName || formatAddress(wallet.address),
            elsewhere(asset.chainId),
          ]
            .filter(Boolean)
            .join(" on ") + useNote(asset)
        : (portfolio?.name ?? ""),
      amount: toAmount(asset.balance, asset.decimals),
      priceUsd: asset.priceUsd,
      valueUsd: asset.valueUsd,
      gain: gainOf(asset),
      contract,
    };
  });
}

const holdingSheet = (holdings: Awaited<ReturnType<typeof listHoldings>>) => ({
  sheet: "Holdings",
  stickyRowsCount: 1,
  columns: widths(26, 10, 22, 18, 16, 16, 16, 16, 10, 48),
  data: [
    head(
      "Name",
      "Coin",
      "Where",
      "Amount",
      "Price (USD)",
      "Value (USD)",
      "Cost (USD)",
      "Gain (USD)",
      "Gain %",
      "Contract"
    ),
    ...holdings.map(({ gain, ...h }) => [
      text(h.name),
      text(h.symbol),
      text(h.place),
      number(h.amount, COINS),
      number(h.priceUsd, PRICE),
      number(h.valueUsd, DOLLARS),
      number(gain && gain.costUsd, DOLLARS),
      number(gain && gain.gainUsd, DOLLARS),
      number(gain && gain.gainPercent !== null ? gain.gainPercent / 100 : null, "0.00%"),
      text(h.contract),
    ]),
  ],
});

/** Everything someone has, bought and sold, as an Excel file. */
export async function writeSpreadsheet(userId: string): Promise<Buffer> {
  const [holdings, sheets] = await Promise.all([listHoldings(userId), tradeSheets(userId)]);
  return writeExcelFile([holdingSheet(holdings), ...sheets]).toBuffer();
}

/** The same without what someone has now, which is nobody else's business. */
export const writeTrades = async (userId: string): Promise<Buffer> =>
  writeExcelFile(await tradeSheets(userId)).toBuffer();

async function tradeSheets(userId: string) {
  const [trades, moves] = await Promise.all([listTrades(userId), listMoves(userId)]);
  const notes = [
    "Gains use the average price of all the coins you had of that kind when you sold.",
    "Some countries want another method for taxes. For the United States, Folioheron has a tax report of its own.",
    "A sale only counts towards the gain as far as the purchases before it are written down.",
    "This is a record to help you, not tax advice.",
  ];
  return [
    {
      sheet: "Purchases and sales",
      stickyRowsCount: 1,
      columns: widths(13, 8, 10, 26, 18, 16, 16, 16, 22, 48),
      data: [
        head(
          "Date",
          "Type",
          "Coin",
          "Name",
          "Amount",
          "Total (USD)",
          "Price each (USD)",
          "Gain (USD)",
          "Where",
          "Contract"
        ),
        ...trades.map((t) => [
          date(t.boughtOn, "yyyy-mm-dd"),
          text(nameTrade(t)),
          text(t.coin.symbol),
          text(t.coin.name),
          number(t.amount, COINS),
          number(t.paidUsd, DOLLARS),
          number(t.paidUsd / t.amount, PRICE),
          number(t.gainUsd, DOLLARS),
          text(t.place ?? ""),
          text(t.coin.contract),
        ]),
      ],
    },
    ...(moves.length > 0
      ? [
          {
            sheet: "Moves",
            stickyRowsCount: 1,
            columns: widths(13, 10, 26, 18, 22, 22, 48),
            data: [
              head("Date", "Coin", "Name", "Amount", "From", "To", "Contract"),
              ...moves.map(({ coin, day, amount, from, to }) => [
                date(day, "yyyy-mm-dd"),
                text(coin.symbol),
                text(coin.name),
                number(amount, COINS),
                text(from),
                text(to),
                text(coin.contract),
              ]),
            ],
          },
        ]
      : []),
    {
      sheet: "Sales by year",
      columns: widths(10, 10, 18, 18, 24),
      data: [
        head("Year", "Sales", "Received (USD)", "Gain (USD)", "Sales without a cost"),
        ...salesByYear(trades).map((y) => [
          number(y.year, "0"),
          number(y.sales, "0"),
          number(y.receivedUsd, DOLLARS),
          number(y.gainUsd, DOLLARS),
          number(y.unknown, "0"),
        ]),
        [],
        ...notes.map((note) => [text(note)]),
      ],
    },
  ];
}

/** What came in as rewards, on a sheet of its own when there were any. */
function rewardSheet({ rewards, currency }: TaxReport) {
  if (rewards.length === 0) return [];
  return [
    {
      sheet: "Rewards",
      stickyRowsCount: 1,
      columns: widths(16, 10, 26, 18, 22),
      data: [
        head("Received", "Coin", "Name", "Amount", `Worth that day (${currency})`),
        ...rewards.map(({ coin, day, amount, usd }) => [
          date(day, "mm/dd/yyyy"),
          text(coin.symbol),
          text(coin.name),
          number(amount, COINS),
          number(usd, DOLLARS),
        ]),
        [
          { value: "Total", fontWeight: "bold" as const },
          null,
          null,
          null,
          number(
            rewards.reduce((sum, r) => sum + r.usd, 0),
            DOLLARS
          ),
        ],
      ],
    },
  ];
}

const aboutSheet = (lines: string[]) => ({
  sheet: "About",
  columns: widths(120),
  data: lines.map((note) => [text(note)]),
});

/** Where the exchange rates came from. Null for a report in dollars, which has none. */
function rateNote({ currency, bank }: TaxReport): string | null {
  if (currency === US_DOLLARS.code) return null;
  return (bank ? RATE_NOTES.bank : RATE_NOTES.average)
    .replace("{0}", currency)
    .replace("{1}", bank ?? "");
}

/** What was sold in a year, in the columns of the US Form 8949. */
export async function writeTaxReport(userId: string, wanted: number | null, asked?: string) {
  const report = await readTaxReport(userId, wanted, "first", asked);
  const { year, lots } = report;
  const part = (sheet: string, isLong: boolean | null) => {
    const own = lots.filter((lot) => lot.isLong === isLong);
    const total = addUpLots(own);
    const isKnown = isLong !== null;
    return {
      sheet,
      stickyRowsCount: 1,
      columns: widths(34, 16, 16, 18, 18, 10, 14, 18, 22, 22),
      data: [
        head(
          "(a) Description",
          "(b) Acquired",
          "(c) Sold",
          "(d) Proceeds",
          "(e) Cost",
          "(f) Code",
          "(g) Adjustment",
          "(h) Gain or loss",
          "Sold in",
          "Moved there from"
        ),
        ...own.map((lot) => [
          text(`${plain(lot.amount)} ${lot.coin.symbol || lot.coin.name}`),
          lot.boughtOn ? date(lot.boughtOn, "mm/dd/yyyy") : text("Unknown"),
          date(lot.soldOn, "mm/dd/yyyy"),
          number(lot.receivedUsd, DOLLARS),
          number(lot.costUsd, DOLLARS),
          null,
          null,
          number(lot.gainUsd, DOLLARS),
          text(lot.place ?? ""),
          text(lot.movedFrom ?? ""),
        ]),
        [
          { value: "Total", fontWeight: "bold" as const },
          null,
          null,
          number(total.receivedUsd, DOLLARS),
          isKnown ? number(total.costUsd, DOLLARS) : null,
          null,
          null,
          isKnown ? number(total.gainUsd, DOLLARS) : null,
        ],
      ],
    };
  };
  const hasUnknown = lots.some((lot) => lot.isLong === null);
  const file = await writeExcelFile([
    part("Short-term", false),
    part("Long-term", true),
    ...(hasUnknown ? [part("Cost unknown", null)] : []),
    ...rewardSheet(report),
    aboutSheet([
      `Sales in ${year}, in the columns of IRS Form 8949.`,
      rateNote(report) ?? "All amounts are in US dollars.",
      ...TAX_NOTES,
    ]),
  ]).toBuffer();
  return { year, file };
}

/** For Brazil, the months of a year, each of which is taxed or not as a whole. */
const monthSheet = ({ lots, currency }: TaxReport) => ({
  sheet: "Months",
  stickyRowsCount: 1,
  columns: widths(14, 20, 20, 20),
  data: [
    head("Month", `Received (${currency})`, `Gains (${currency})`, `Taxed (${currency})`),
    ...countBrazil(lots).map(({ month, received, gains, taxed }) => [
      text(month),
      number(received, DOLLARS),
      number(gains, DOLLARS),
      number(taxed, DOLLARS),
    ]),
  ],
});

/** Coins given for others, on a sheet of their own, where a country doesn't tax that. */
function swapSheet({ swaps, currency }: TaxReport) {
  if (swaps.length === 0) return [];
  return [
    {
      sheet: "Swaps",
      stickyRowsCount: 1,
      columns: widths(14, 18, 14, 18, 14, 20),
      data: [
        head("Day", "Gave", "Coin", "Got", "Coin", `Worth (${currency})`),
        ...swaps.map(({ day, from, to, worth }) => [
          date(day, "yyyy-mm-dd"),
          number(from.amount, COINS),
          text(from.coin.symbol || from.coin.name),
          number(to.amount, COINS),
          text(to.coin.symbol || to.coin.name),
          number(worth, DOLLARS),
        ]),
      ],
    },
  ];
}

/** What was sold in a year in France, with what form 2086 asks for each sale. */
export async function writeFrenchReport(userId: string, wanted: number | null) {
  const report = await readTaxReport(userId, wanted, "france", METHOD_CURRENCY.france);
  const { year, lots, currency, unpriced } = report;
  const { received, net, taxed } = countFrance(lots);
  const bold = (value: string) => ({ value, fontWeight: "bold" as const });
  const line = (label: string, amount: number) => [
    bold(label),
    ...Array(8).fill(null),
    number(amount, DOLLARS),
  ];
  const file = await writeExcelFile([
    {
      sheet: "Sales",
      stickyRowsCount: 1,
      columns: widths(18, 10, 26, 18, 28, 20, 28, 24, 20, 22),
      data: [
        head(
          "Sold",
          "Coin",
          "Name",
          "Amount",
          `All coins were worth (${currency})`,
          `Received (${currency})`,
          `All coins had cost (${currency})`,
          `Part of that (${currency})`,
          "Sold in",
          `Gain or loss (${currency})`
        ),
        ...lots.map((lot) => [
          date(lot.soldOn, "yyyy-mm-dd"),
          text(lot.coin.symbol),
          text(lot.coin.name),
          number(lot.amount, COINS),
          number(lot.whole?.worth ?? null, DOLLARS),
          number(lot.receivedUsd, DOLLARS),
          number(lot.whole?.paid ?? null, DOLLARS),
          number(lot.costUsd, DOLLARS),
          text(lot.place ?? ""),
          number(lot.gainUsd, DOLLARS),
        ]),
        [
          bold("Total"),
          null,
          null,
          null,
          null,
          number(received, DOLLARS),
          null,
          null,
          null,
          number(net, DOLLARS),
        ],
        line("Taxed", taxed),
      ],
    },
    ...swapSheet(report),
    ...rewardSheet(report),
    aboutSheet([
      `Sales in the French tax year ${year}.`,
      ...(unpriced.length > 0
        ? [
            `Without a price on some of these days, and so counted as nothing: ${unpriced.join(", ")}.`,
          ]
        : []),
      ...(lots.some((lot) => lot.whole?.isShort)
        ? ["More of some coins was sold than bought, so what they cost is missing."]
        : []),
      rateNote(report) ?? DOLLAR_NOTE,
      ...METHOD_NOTES.france,
    ]),
  ]).toBuffer();
  return { year, file };
}

/** What was sold in a year, where each coin cost the average of all that were there. */
export async function writeAverageReport(
  userId: string,
  wanted: number | null,
  asked?: string,
  method: "average" | "brazil" = "average"
) {
  const report = await readTaxReport(userId, wanted, method, asked);
  const { year, lots, currency } = report;
  const total = addUpLots(lots);
  const file = await writeExcelFile([
    {
      sheet: "Sales",
      stickyRowsCount: 1,
      columns: widths(14, 10, 26, 18, 20, 20, 20, 22),
      data: [
        head(
          "Sold",
          "Coin",
          "Name",
          "Amount",
          `Received (${currency})`,
          `Average cost (${currency})`,
          `Gain or loss (${currency})`,
          "Sold in"
        ),
        ...lots.map((lot) => [
          date(lot.soldOn, "yyyy-mm-dd"),
          text(lot.coin.symbol),
          text(lot.coin.name),
          number(lot.amount, COINS),
          number(lot.receivedUsd, DOLLARS),
          lot.costUsd === null ? text("Unknown") : number(lot.costUsd, DOLLARS),
          number(lot.gainUsd, DOLLARS),
          text(lot.place ?? ""),
        ]),
        [
          { value: "Total", fontWeight: "bold" as const },
          null,
          null,
          null,
          number(total.receivedUsd, DOLLARS),
          number(total.costUsd, DOLLARS),
          number(total.gainUsd, DOLLARS),
        ],
      ],
    },
    ...(method === "brazil" ? [monthSheet(report)] : []),
    ...rewardSheet(report),
    aboutSheet([
      `Sales in ${year}, at the average cost of each coin.`,
      rateNote(report) ?? DOLLAR_NOTE,
      ...METHOD_NOTES[method],
    ]),
  ]).toBuffer();
  return { year, file };
}

const RULES = {
  "same day": "Bought the same day",
  "30 days": "Bought within 30 days after",
  pool: "Average of the others",
};

const COUNTRY: Record<LotMethod, string> = {
  germany: "German",
  australia: "Australian",
  spain: "Spanish",
  portugal: "Portuguese",
};
const KEPT_FOR: Record<LotMethod, [short: string, long: string]> = {
  germany: ["A year or less", "More than a year"],
  australia: ["Less than 12 months", "12 months or more"],
  portugal: ["Less than 365 days", "365 days or more"],
  // It makes no difference there.
  spain: ["", ""],
};

/** What was sold in a year where the coins bought first go first, with how long it was kept. */
export async function writeLotReport(userId: string, wanted: number | null, method: LotMethod) {
  const report = await readTaxReport(userId, wanted, method, METHOD_CURRENCY[method]);
  const { year, lots, currency } = report;
  const total = addUpLots(lots);
  const split = splitByAge(lots);
  const bold = (value: string) => ({ value, fontWeight: "bold" as const });
  const line = (label: string, amount: number) => [
    bold(label),
    ...Array(6).fill(null),
    number(amount, DOLLARS),
  ];
  const sums = () => {
    if (method === "germany") {
      const { net, free, taxed } = countGermany(split, year);
      return [line("Kept for a year or less", net), line("Tax-free", free), line("Taxed", taxed)];
    }
    if (method !== "australia") {
      const { net, free, taxed, later } = countIberia(split);
      return [
        ...(method === "portugal"
          ? [line("Kept for less than 365 days", net), line("Tax-free", free)]
          : [line("Gains", split.shortGains), line("Losses", -split.shortLosses)]),
        line("Taxed", taxed),
        line("Losses left", later),
      ];
    }
    const { discount, taxed, later } = countAustralia(split);
    return [
      line("Discount", -discount),
      line("Added to income", taxed),
      line("Losses left for later years", later),
    ];
  };
  const [short, long] = KEPT_FOR[method];
  const file = await writeExcelFile([
    {
      sheet: "Sales",
      stickyRowsCount: 1,
      columns: widths(28, 14, 10, 26, 18, 20, 20, 20, 22, 22, 22),
      data: [
        head(
          "Sold",
          "Bought",
          "Coin",
          "Name",
          "Amount",
          `Received (${currency})`,
          `Cost (${currency})`,
          `Gain or loss (${currency})`,
          "Kept for",
          "Sold in",
          "Moved there from"
        ),
        ...lots.map((lot) => [
          date(lot.soldOn, "yyyy-mm-dd"),
          lot.boughtOn ? date(lot.boughtOn, "yyyy-mm-dd") : text("Unknown"),
          text(lot.coin.symbol),
          text(lot.coin.name),
          number(lot.amount, COINS),
          number(lot.receivedUsd, DOLLARS),
          lot.costUsd === null ? text("Unknown") : number(lot.costUsd, DOLLARS),
          number(lot.gainUsd, DOLLARS),
          text(lot.isLong === null ? "Unknown" : lot.isLong ? long : short),
          text(lot.place ?? ""),
          text(lot.movedFrom ?? ""),
        ]),
        [
          bold("Total"),
          null,
          null,
          null,
          null,
          number(total.receivedUsd, DOLLARS),
          number(total.costUsd, DOLLARS),
          number(total.gainUsd, DOLLARS),
        ],
        ...sums(),
      ],
    },
    ...swapSheet(report),
    ...rewardSheet(report),
    aboutSheet([
      `Sales in the ${COUNTRY[method]} tax year ${nameTaxYear(year, method)}.`,
      rateNote(report) ?? DOLLAR_NOTE,
      ...METHOD_NOTES[method],
    ]),
  ]).toBuffer();
  return { year, file };
}

/** What was sold in a UK tax year, matched the way HMRC wants it. */
export async function writeUkReport(userId: string, wanted: number | null, asked?: string) {
  const report = await readTaxReport(userId, wanted, "uk", asked);
  const { year, lots, currency } = report;
  const total = addUpLots(lots);
  const { gainsUsd, lossesUsd } = splitGains(lots);
  const bold = (value: string) => ({ value, fontWeight: "bold" as const });
  const line = (label: string, usd: number) => [
    bold(label),
    null,
    null,
    null,
    null,
    null,
    null,
    number(usd, DOLLARS),
  ];
  const file = await writeExcelFile([
    {
      sheet: "Sales",
      stickyRowsCount: 1,
      columns: widths(18, 10, 26, 18, 28, 20, 20, 20),
      data: [
        head(
          "Sold",
          "Coin",
          "Name",
          "Amount",
          "Matched with",
          `Received (${currency})`,
          `Cost (${currency})`,
          `Gain or loss (${currency})`
        ),
        ...lots.map((lot) => [
          date(lot.soldOn, "yyyy-mm-dd"),
          text(lot.coin.symbol),
          text(lot.coin.name),
          number(lot.amount, COINS),
          text(
            lot.rule
              ? `${RULES[lot.rule]}${lot.rule === "30 days" ? `, ${lot.boughtOn}` : ""}`
              : "Unknown"
          ),
          number(lot.receivedUsd, DOLLARS),
          lot.costUsd === null ? text("Unknown") : number(lot.costUsd, DOLLARS),
          number(lot.gainUsd, DOLLARS),
        ]),
        [
          bold("Total"),
          null,
          null,
          null,
          null,
          number(total.receivedUsd, DOLLARS),
          number(total.costUsd, DOLLARS),
          number(total.gainUsd, DOLLARS),
        ],
        line("Gains", gainsUsd),
        line("Losses", lossesUsd),
      ],
    },
    ...rewardSheet(report),
    aboutSheet([
      `Sales in the UK tax year ${nameTaxYear(year, "uk")}.`,
      rateNote(report) ?? DOLLAR_NOTE,
      ...UK_NOTES,
    ]),
  ]).toBuffer();
  return { year, file };
}
