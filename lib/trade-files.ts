/**
 * Reading purchases and sales out of the files that exchanges let people download. This runs in
 * the browser: such a file often has a name and addresses in it, and those have no business on
 * the server.
 */
export interface FoundTrade {
  kind: "BUY" | "SELL";
  /** Came in as a reward, for example from staking. */
  isReward?: true;
  /** A day, as 2026-03-14. */
  day: string;
  symbol: string;
  /** Only files that Nexus made say which coin it is beyond doubt. */
  contract?: string;
  /** The wallet or exchange it happened in. */
  place?: string;
  amount: number;
  /** Paid or received for all of it. Null when the file doesn't say it in dollars. */
  usd: number | null;
}

export interface TradeFile {
  source: string;
  /** Whether the source is an exchange, so that everything in it happened there. */
  isExchange: boolean;
  trades: FoundTrade[];
  /** Lines that were left out, by why. */
  left: Array<{ reason: string; count: number }>;
}

/** A file that can't be used, with a message for the person who chose it. */
export class FileProblem extends Error {}

export const DOLLARS = [
  "USD",
  "USDT",
  "USDC",
  "BUSD",
  "FDUSD",
  "TUSD",
  "DAI",
  "USDP",
  "PAX",
  "USD1",
  "PYUSD",
];
const OTHER_MONEY =
  "AED ARS AUD BRL CAD CHF COP CZK EUR EURI AEUR GBP IDR IDRT JPY KZT MXN NGN PLN RON RUB THB TRY UAH ZAR".split(
    " "
  );
const COIN_QUOTES = ["BTC", "ETH", "BNB", "SOL", "XRP", "TRX", "DOGE", "DOT"];
// The longest first, so that BTCFDUSD isn't read as a coin called BTCFD.
const QUOTES = [...DOLLARS, ...OTHER_MONEY, ...COIN_QUOTES].sort((a, b) => b.length - a.length);
/** What exchanges have called a coin that goes by another name today. */
const RENAMED: Record<string, string> = { ETH2: "ETH", CGLD: "CELO" };

const isDollar = (symbol: string) => DOLLARS.includes(symbol);
const isMoney = (symbol: string) => isDollar(symbol) || OTHER_MONEY.includes(symbol);

const REASONS = {
  moved: "coins moved in or out, or money paid in or out",
  reward: "rewards in dollar coins like USDC, which can count as income too",
  elsewhere: "trades, which are in Binance's Trade History instead",
  dollar: "dollar coins like USDC, which count as dollars",
  unfinished: "trades that weren't completed",
  other: "neither a purchase nor a sale",
  unreadable: "lines that couldn't be read",
};
type Reason = keyof typeof REASONS;

/** Split a table of text into cells, with quotes around those that have a comma or a new line. */
export function parseTable(text: string, separator: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell);
    cell = "";
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (char === '"' && cell.trim() === "") {
      cell = "";
      quoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") endRow();
    else if (char !== "\r") cell += char;
  }
  endRow();
  return rows;
}

/** Adding up can leave a speck, which would make the same trade look like another one. */
const tidy = (n: number) => Number(n.toPrecision(12));

/** The size of a number, without its sign, currency or thousands. Null when it isn't one. */
function size(text: string | undefined, decimalComma = false): number | null {
  let digits = (text ?? "").replace(/[^\d.,eE-]/g, "").replace(/^-/, "");
  digits = decimalComma ? digits.replace(/\./g, "").replace(",", ".") : digits.replace(/,/g, "");
  const value = digits === "" ? NaN : Number(digits);
  return Number.isFinite(value) ? Math.abs(value) : null;
}

/** The day a time is on, in UTC. Binance leaves out the century. */
function dayOf(text: string | undefined): string | null {
  const [, year, rest] = /^\s*(\d{4}|\d{2})-(\d{2}-\d{2})(?!\d)/.exec(text ?? "") ?? [];
  if (!year) return null;
  const day = `${year.length === 2 ? "20" : ""}${year}-${rest}`;
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day) ? day : null;
}

type Cells = (...names: string[]) => string | undefined;
interface Notes {
  add: (trade: FoundTrade) => void;
  leave: (reason: Reason) => void;
}
interface Format {
  source: string;
  fits: (has: (...names: string[]) => boolean) => boolean;
  read: (rows: Cells[], notes: Notes, decimalComma: boolean) => void;
}

const clean = (symbol: string | undefined) => {
  const text = (symbol ?? "").trim().toUpperCase();
  return RENAMED[text] ?? text;
};

/** One coin swapped for another is a sale and a purchase. Money on either side is neither. */
function addSwap(
  { add }: Notes,
  day: string,
  from: { symbol: string; amount: number },
  to: { symbol: string; amount: number },
  usd: number | null
) {
  const worth =
    usd ?? (isDollar(from.symbol) ? from.amount : isDollar(to.symbol) ? to.amount : null);
  if (!isMoney(from.symbol)) add({ kind: "SELL", day, ...from, usd: worth });
  if (!isMoney(to.symbol)) add({ kind: "BUY", day, ...to, usd: worth });
}

/** A reward costs what it was worth. Zero is a gap in the file, so that day's price has to do. */
function addReward(
  { add, leave }: Notes,
  day: string | null,
  symbol: string,
  amount: number | null,
  usd: number | null
) {
  if (isMoney(symbol)) leave("reward");
  else if (!day || !symbol || !amount) leave("unreadable");
  else add({ kind: "BUY", isReward: true, day, symbol, amount, usd: usd || null });
}

const totalOf = (cell: Cells) =>
  size(
    cell(
      "total (inclusive of fees and/or spread)",
      "total (inclusive of fees)",
      "usd total (inclusive of fees)"
    )
  );

const coinbase: Format = {
  source: "Coinbase",
  fits: (has) => has("transaction type") && has("quantity transacted") && has("asset"),
  read(rows, notes) {
    for (const cell of rows) {
      const type = (cell("transaction type") ?? "").trim().toLowerCase();
      const day = dayOf(cell("timestamp"));
      const symbol = clean(cell("asset"));
      const amount = size(cell("quantity transacted"));
      const text = cell("notes") ?? "";
      const isBuy = /^(advanced? trade )?buy$/.test(type);
      const isSale = /^(advanced? trade )?sell$|^retail simple dust$/.test(type);
      const isSwap = type === "convert";
      if (!isBuy && !isSale && !isSwap) {
        if (/reward|staking income|earn|interest|rebate/.test(type)) {
          const isTaken = (cell("quantity transacted") ?? "").trim().startsWith("-");
          if (isTaken) notes.leave("other");
          else {
            const isUsd = isDollar(clean(cell("price currency", "spot price currency") ?? "USD"));
            addReward(notes, day, symbol, amount, isUsd ? totalOf(cell) : null);
          }
          continue;
        }
        notes.leave(
          /send|receive|deposit|withdrawal|transfer|savings/.test(type) ? "moved" : "other"
        );
        continue;
      }
      if (!day || !symbol || !amount) {
        notes.leave("unreadable");
        continue;
      }
      // The oldest files have the currency in front of each heading instead.
      const currency = clean(cell("price currency", "spot price currency") ?? "USD");
      const usd = isDollar(currency) ? totalOf(cell) : null;
      const own = { symbol, amount };
      if (isSwap) {
        const [, count, other] = /\bto ([\d.,]+) ([A-Za-z0-9]+)\s*$/.exec(text.trim()) ?? [];
        const got = size(count);
        if (got) addSwap(notes, day, own, { symbol: clean(other), amount: got }, usd);
        else notes.leave("unreadable");
        continue;
      }
      if (isMoney(symbol)) {
        notes.leave("dollar");
        continue;
      }
      // A trade against another coin, such as "Bought 2 ETH for 0.1 BTC on ETH-BTC at ...".
      const [, count, other] = / for ([\d.,]+) ([A-Za-z0-9]+) on /.exec(text) ?? [];
      const against = { symbol: clean(other), amount: size(count) ?? 0 };
      if (against.amount > 0 && !isMoney(against.symbol)) {
        addSwap(notes, day, isBuy ? against : own, isBuy ? own : against, usd);
      } else notes.add({ kind: isBuy ? "BUY" : "SELL", day, ...own, usd });
    }
  },
};

/** The two sides of a pair written as one word, such as ETHBTC. */
function splitPair(pair: string): [string, string] | null {
  const name = pair.trim().toUpperCase().replace(/[-/_]/g, "");
  const quote = QUOTES.find((q) => name.endsWith(q) && name.length > q.length);
  return quote ? [name.slice(0, -quote.length), quote] : null;
}

const binanceTrades: Format = {
  source: "Binance",
  fits: (has) =>
    (has("pair") && has("side") && has("executed") && has("amount")) ||
    (has("market") && has("type") && has("amount") && has("total") && has("fee")),
  read(rows, notes) {
    // One order is often filled in many small parts, all in the same second.
    const orders = new Map<
      string,
      { day: string; isBuy: boolean; base: string; quote: string; amount: number; total: number }
    >();
    for (const cell of rows) {
      const time = (cell("date(utc)", "date") ?? "").trim();
      const day = dayOf(time);
      const side = (cell("side") ?? cell("type") ?? "").trim().toUpperCase();
      const pair = splitPair(cell("pair", "market") ?? "");
      const isNew = cell("executed") !== undefined;
      /** The number in "0.5BTC". The coin's name goes first, as it can have digits too. */
      const count = (text: string | undefined, symbol: string) => {
        const value = (text ?? "").trim().toUpperCase();
        return size(value.endsWith(symbol) ? value.slice(0, -symbol.length) : value);
      };
      const amount = pair && count(cell(isNew ? "executed" : "amount"), pair[0]);
      const total = pair && count(cell(isNew ? "amount" : "total"), pair[1]);
      if (!day || !pair || !amount || total === null || !/^(BUY|SELL)$/.test(side)) {
        notes.leave("unreadable");
        continue;
      }
      const [base, quote] = pair;
      if (isMoney(base)) {
        notes.leave("dollar");
        continue;
      }
      const isBuy = side === "BUY";
      const feeText = (cell("fee") ?? "").trim().toUpperCase();
      const feeCoin = (cell("fee coin") ?? "").trim().toUpperCase();
      // A fee in a third coin, such as BNB, is too small to look up.
      const feeIn = (symbol: string) =>
        (feeCoin ? feeCoin === symbol : feeText.endsWith(symbol))
          ? (count(feeText, symbol) ?? 0)
          : 0;
      const key = [time, base, quote, side].join("|");
      const order = orders.get(key) ?? { day, isBuy, base, quote, amount: 0, total: 0 };
      order.amount += amount - (isBuy ? feeIn(base) : 0);
      order.total += total + (isBuy ? feeIn(quote) : -feeIn(quote));
      orders.set(key, order);
    }
    for (const { day, isBuy, base, quote, amount, total } of orders.values()) {
      const coin = { symbol: clean(base), amount: tidy(amount) };
      const other = { symbol: clean(quote), amount: tidy(Math.max(0, total)) };
      addSwap(notes, day, isBuy ? other : coin, isBuy ? coin : other, null);
    }
  },
};

const binanceConverts: Format = {
  source: "Binance",
  fits: (has) => has("pair") && has("sell") && has("buy") && has("status"),
  read(rows, notes) {
    for (const cell of rows) {
      if (!/^success/i.test((cell("status") ?? "").trim())) {
        notes.leave("unfinished");
        continue;
      }
      const day = dayOf(cell("date", "date(utc)"));
      const side = (name: string) => {
        const [count, symbol] = (cell(name) ?? "").trim().split(/\s+/);
        return { symbol: clean(symbol), amount: size(count) ?? 0 };
      };
      const [from, to] = [side("sell"), side("buy")];
      if (!day || !from.symbol || !to.symbol || !from.amount || !to.amount) {
        notes.leave("unreadable");
      } else if (isMoney(from.symbol) && isMoney(to.symbol)) notes.leave("dollar");
      else addSwap(notes, day, from, to, null);
    }
  },
};

/** Binance's list of every movement. It doesn't say what was paid, so only the rewards are of use. */
const binanceStatement: Format = {
  source: "Binance",
  fits: (has) => has("operation") && has("coin") && has("change"),
  read(rows, notes) {
    for (const cell of rows) {
      const operation = (cell("operation") ?? "").trim().toLowerCase();
      const change = (cell("change") ?? "").trim();
      if (/reward|interest|airdrop|^distribution$/.test(operation) && !change.startsWith("-")) {
        const day = dayOf(cell("utc_time", "time", "date(utc)"));
        addReward(notes, day, clean(cell("coin")), size(change), null);
      } else if (/buy|sell|sold|trade|transaction|fee|convert|dust|small assets/.test(operation)) {
        notes.leave("elsewhere");
      } else {
        const isMoved = /deposit|withdraw|transfer|subscription|redemption|purchase/;
        notes.leave(isMoved.test(operation) ? "moved" : "other");
      }
    }
  },
};

/** What Nexus writes, and simple enough to make by hand in any spreadsheet. */
const plain: Format = {
  source: "your file",
  fits: (has) =>
    has("date", "day") &&
    has("type", "side", "kind") &&
    has("coin", "symbol", "asset") &&
    has("amount", "quantity"),
  read(rows, notes, decimalComma) {
    for (const cell of rows) {
      const type = cell("type", "side", "kind") ?? "";
      const isSale = /\b(sell|sold|sale)\b/i.test(type);
      const isReward = !isSale && /\b(rewards?|staking|interest|airdrop)\b/i.test(type);
      if (!isSale && !isReward && !/\b(buy|bought|purchase)\b/i.test(type)) {
        notes.leave("other");
        continue;
      }
      const day = dayOf(cell("date", "day"));
      const symbol = clean(cell("coin", "symbol", "asset"));
      const amount = size(cell("amount", "quantity"), decimalComma);
      if (!day || !symbol || !amount) {
        notes.leave("unreadable");
        continue;
      }
      const contract = cell("contract")?.trim();
      const place = cell("place", "where", "exchange", "wallet")?.trim().slice(0, 60);
      const usd = size(cell("total", "total usd", "total (usd)"), decimalComma);
      const kind = isSale ? "SELL" : "BUY";
      notes.add({
        kind,
        ...(isReward ? { isReward } : {}),
        day,
        symbol,
        amount,
        usd,
        ...(contract ? { contract } : {}),
        ...(place ? { place } : {}),
      });
    }
  },
};

const FORMATS = [coinbase, binanceTrades, binanceConverts, binanceStatement, plain];

/** Read a file, whatever it turns out to be. Throws a FileProblem when it is of no use. */
export function readTradeFile(text: string): TradeFile {
  if (text.startsWith("PK")) {
    throw new FileProblem(
      "That's a zip or an Excel file. Unpack it, or open it and save it as CSV, and choose that."
    );
  }
  const body = text.replace(/^\uFEFF/, "");
  const top = body.slice(0, 5000);
  const often = (char: string) => top.split(char).length;
  const separator = [",", ";", "\t"].reduce((a, b) => (often(b) > often(a) ? b : a));
  const table = parseTable(body, separator);

  // Coinbase starts with a few lines about the account.
  for (const [at, row] of table.slice(0, 20).entries()) {
    const heads = row.map((c) => c.trim().toLowerCase());
    const has = (...names: string[]) => names.some((name) => heads.includes(name));
    const format = FORMATS.find((f) => f.fits(has));
    if (!format) continue;

    const trades: FoundTrade[] = [];
    const counts = new Map<Reason, number>();
    const leave = (reason: Reason) => void counts.set(reason, (counts.get(reason) ?? 0) + 1);
    const lines = table.slice(at + 1).map((cells): Cells => {
      return (...names) => {
        const index = heads.findIndex((head) => names.includes(head));
        // A quote in front is how spreadsheets are told that something isn't a formula.
        return index < 0 ? undefined : cells[index]?.replace(/^'/, "");
      };
    });
    const add = (trade: FoundTrade) =>
      trade.amount > 0 ? trades.push(trade) : leave("unreadable");
    format.read(lines, { add, leave }, separator === ";");
    if (format === binanceStatement && trades.length === 0) {
      throw new FileProblem(
        "That's Binance's list of every movement. It has no rewards in it, and doesn't say what trades cost. Under Orders, open Trade History and export that instead."
      );
    }
    return {
      source: format.source,
      isExchange: format !== plain,
      trades,
      left: [...counts].map(([reason, count]) => ({ reason: REASONS[reason], count })),
    };
  }
  throw new FileProblem(
    "Nexus doesn't know this kind of file. Choose the transactions from Coinbase, the trade history from Binance, or a table with the columns Date, Type, Coin, Amount and Total."
  );
}
