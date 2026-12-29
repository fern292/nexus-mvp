import writeExcelFile from "write-excel-file/node";
import { formatAddress, toAmount } from "@/lib/format";
import { readGains } from "@/lib/gains";
import { refreshPrices } from "@/lib/portfolio";
import { listMoves } from "@/lib/moves";
import { elsewhere, owedCoin } from "@/lib/networks";
import { prisma } from "@/lib/prisma";
import { listTrades, readTaxReport } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";
import { addUpLots, AVERAGE_NOTES, TAX_NOTES } from "@/lib/tax-report";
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

/** Everything someone has, bought and sold, as an Excel file. */
export async function writeSpreadsheet(userId: string): Promise<Buffer> {
  const [holdings, trades, moves] = await Promise.all([
    listHoldings(userId),
    listTrades(userId),
    listMoves(userId),
  ]);
  const notes = [
    "Gains use the average price of all the coins you had of that kind when you sold.",
    "Some countries want another method for taxes. For the United States, Folioheron has a tax report of its own.",
    "A sale only counts towards the gain as far as the purchases before it are written down.",
    "This is a record to help you, not tax advice.",
  ];
  return writeExcelFile([
    {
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
    },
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
        ...trades.map(({ coin, kind, isReward, boughtOn, amount, paidUsd, gainUsd, place }) => [
          date(boughtOn, "yyyy-mm-dd"),
          text(kind === "SELL" ? "Sell" : isReward ? "Reward" : "Buy"),
          text(coin.symbol),
          text(coin.name),
          number(amount, COINS),
          number(paidUsd, DOLLARS),
          number(paidUsd / amount, PRICE),
          number(gainUsd, DOLLARS),
          text(place ?? ""),
          text(coin.contract),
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
  ]).toBuffer();
}

/** What came in as rewards, on a sheet of its own when there were any. */
function rewardSheet(rewards: TaxReport["rewards"]) {
  if (rewards.length === 0) return [];
  return [
    {
      sheet: "Rewards",
      stickyRowsCount: 1,
      columns: widths(16, 10, 26, 18, 22),
      data: [
        head("Received", "Coin", "Name", "Amount", "Worth that day (USD)"),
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

/** What was sold in a year, in the columns of the US Form 8949. */
export async function writeTaxReport(userId: string, wanted: number | null) {
  const { year, lots, rewards } = await readTaxReport(userId, wanted);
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
    ...rewardSheet(rewards),
    aboutSheet([
      `Sales in ${year}, in the columns of IRS Form 8949. All amounts are in US dollars.`,
      ...TAX_NOTES,
    ]),
  ]).toBuffer();
  return { year, file };
}

/** What was sold in a year, where each coin cost the average of all that were there. */
export async function writeAverageReport(userId: string, wanted: number | null) {
  const { year, lots, rewards } = await readTaxReport(userId, wanted, "average");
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
          "Received (USD)",
          "Average cost (USD)",
          "Gain or loss (USD)",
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
    ...rewardSheet(rewards),
    aboutSheet([`Sales in ${year}, at the average cost of each coin.`, ...AVERAGE_NOTES]),
  ]).toBuffer();
  return { year, file };
}
