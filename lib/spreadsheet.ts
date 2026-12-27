import writeExcelFile from "write-excel-file/node";
import { formatAddress, toAmount } from "@/lib/format";
import { readGains } from "@/lib/gains";
import { refreshPrices } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { listTrades } from "@/lib/purchases";
import { assetsIn } from "@/lib/scope";
import { salesByYear } from "@/lib/trade-table";

const DOLLARS = "#,##0.00";
const PRICE = "#,##0.00######";
const COINS = "#,##0.########";

const head = (...names: string[]) =>
  names.map((value) => ({ value, fontWeight: "bold" as const, backgroundColor: "#DCE6F5" }));
const text = (value: string) => ({ value, type: String });
const number = (value: number | null, format: string) =>
  value === null || !Number.isFinite(value) ? null : { value, type: Number, format };
const widths = (...sizes: number[]) => sizes.map((width) => ({ width }));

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
        ? wallet.label || wallet.ensName || formatAddress(wallet.address)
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
  const [holdings, trades] = await Promise.all([listHoldings(userId), listTrades(userId)]);
  const notes = [
    "Gains use the average price of all the coins you had of that kind when you sold.",
    "Some countries, such as the United States, want another method for taxes. The purchases and sales in this file are what a tax adviser or tax program needs to work that out.",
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
      columns: widths(13, 8, 10, 26, 18, 16, 16, 16, 48),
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
          "Contract"
        ),
        ...trades.map(({ coin, kind, boughtOn, amount, paidUsd, gainUsd }) => [
          { value: new Date(`${boughtOn}T00:00:00Z`), type: Date, format: "yyyy-mm-dd" },
          text(kind === "SELL" ? "Sell" : "Buy"),
          text(coin.symbol),
          text(coin.name),
          number(amount, COINS),
          number(paidUsd, DOLLARS),
          number(paidUsd / amount, PRICE),
          number(gainUsd, DOLLARS),
          text(coin.contract),
        ]),
      ],
    },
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
