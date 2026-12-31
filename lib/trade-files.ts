import type { SpentAs } from "@/lib/spent";

/**
 * Reading purchases and sales out of the files that exchanges let people download. This runs in
 * the browser: such a file often has a name and addresses in it, and those have no business on
 * the server.
 */
export interface FoundTrade {
  kind: "BUY" | "SELL";
  /** Came in as a reward, for example from staking. */
  isReward?: true;
  /** Paid with or given away, instead of sold for money. */
  spentAs?: SpentAs;
  /** A day, as 2026-03-14. */
  day: string;
  symbol: string;
  /** Only files that Folioheron made say which coin it is beyond doubt. */
  contract?: string;
  /** The wallet or exchange it happened in. */
  place?: string;
  amount: number;
  /** Paid or received for all of it. Null when the file doesn't say it in dollars. */
  usd: number | null;
}

/** Coins that went in or out. The file doesn't say which wallet or exchange was at the other end. */
export interface FoundMove {
  day: string;
  symbol: string;
  amount: number;
  isIn: boolean;
}

export interface TradeFile {
  source: string;
  /** Whether the source is an exchange, so that everything in it happened there. */
  isExchange: boolean;
  trades: FoundTrade[];
  moves: FoundMove[];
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
/** Dollar coins that aren't looked for at the end of a pair: STGUSD is STG in dollars, not ST in GUSD. */
const MORE_DOLLARS = ["GUSD", "RLUSD", "USDG"];
const OTHER_MONEY =
  "AED ARS AUD BRL CAD CHF COP CZK EUR EURI AEUR GBP HKD IDR IDRT JPY KZT MXN NGN PLN RON RUB SGD THB TRY UAH ZAR".split(
    " "
  );
const COIN_QUOTES = ["BTC", "ETH", "BNB", "SOL", "XRP", "TRX", "DOGE", "DOT"];
// The longest first, so that BTCFDUSD isn't read as a coin called BTCFD.
const QUOTES = [...DOLLARS, ...OTHER_MONEY, ...COIN_QUOTES].sort((a, b) => b.length - a.length);
/** What exchanges have called a coin that goes by another name today. */
const RENAMED: Record<string, string> = { ETH2: "ETH", CGLD: "CELO" };

const isDollar = (symbol: string) => DOLLARS.includes(symbol) || MORE_DOLLARS.includes(symbol);
const isMoney = (symbol: string) => isDollar(symbol) || OTHER_MONEY.includes(symbol);

const REASONS = {
  moved: "money paid in or out, or coins moved within the exchange",
  reward: "rewards in dollar coins like USDC, which can count as income too",
  elsewhere: "trades, which are in Binance's Trade History instead",
  dollar: "dollar coins like USDC, which count as dollars",
  unfinished: "trades that weren't completed",
  margin: "trades with borrowed money, which Folioheron can't work out",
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

interface Side {
  symbol: string;
  amount: number;
}
type Cells = (...names: string[]) => string | undefined;
interface Notes {
  add: (trade: FoundTrade) => void;
  move: (move: FoundMove) => void;
  leave: (reason: Reason) => void;
}
/** What a format may need to know besides the lines themselves. */
interface About {
  decimalComma: boolean;
  heads: string[];
  /** The text above the table, such as the account and the time zone. */
  above: string;
}
interface Format {
  source: string;
  fits: (has: (...names: string[]) => boolean) => boolean;
  read: (rows: Cells[], notes: Notes, about: About) => void;
}

const clean = (symbol: string | undefined) => {
  const text = (symbol ?? "").trim().toUpperCase();
  return RENAMED[text] ?? text;
};

/** One coin swapped for another is a sale and a purchase. Money on either side is neither. */
function addSwap({ add }: Notes, day: string, from: Side, to: Side, usd: number | null) {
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

/** Coins that came in from somewhere else, or went there. Dollars and dollar coins don't matter. */
function addMove(
  { move, leave }: Notes,
  day: string | null,
  symbol: string,
  amount: number | null,
  isIn: boolean
) {
  if (isMoney(symbol)) leave("moved");
  else if (!day || !symbol || !amount) leave("unreadable");
  else move({ day, symbol, amount, isIn });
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
        if (type === "send" || type === "receive") {
          addMove(notes, day, symbol, amount, type === "receive");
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

/** Binance's list of every movement. It doesn't say what was paid, so trades aren't read from it. */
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
      } else if (/^(deposit|withdraw(al)?)$/.test(operation)) {
        const day = dayOf(cell("utc_time", "time", "date(utc)"));
        addMove(notes, day, clean(cell("coin")), size(change), operation === "deposit");
      } else if (/buy|sell|sold|trade|transaction|fee|convert|dust|small assets/.test(operation)) {
        notes.leave("elsewhere");
      } else {
        const isMoved = /deposit|withdraw|transfer|subscription|redemption|purchase/;
        notes.leave(isMoved.test(operation) ? "moved" : "other");
      }
    }
  },
};

/** A number with its sign, which spreadsheets can write as ($5.00). Nothing counts as zero. */
const signed = (text: string | undefined) =>
  (size(text) ?? 0) * (/^[-(]/.test((text ?? "").trim()) ? -1 : 1);

/** Kraken's own names for some coins, next to X or Z in front of the oldest ones. */
const KRAKEN_NAMES: Record<string, string> = {
  XBT: "BTC",
  XDG: "DOGE",
  LUNA: "LUNC",
  LUNA2: "LUNA",
};
function krakenCoin(text: string | undefined): string {
  const name = (text ?? "")
    .trim()
    .toUpperCase()
    // Staked or set aside, such as DOT28.S and ETH.F. It is the same coin.
    .replace(/(\d{2}\.S|\.(S|M|P|F|B|HOLD|CORE|INK))$/, "")
    .replace(/^Z(?=(USD|EUR|GBP|CAD|JPY|AUD)$)/, "")
    .replace(/^X(?=(XBT|XDG|ETH|ETC|LTC|MLN|REP|XLM|XMR|XRP|ZEC)$)/, "");
  return clean(KRAKEN_NAMES[name] ?? name);
}

/** Kraken's list of every movement. A trade has a line for each side, with the same refid. */
const krakenLedger: Format = {
  source: "Kraken",
  fits: (has) => has("txid") && has("refid") && has("asset") && has("amount") && has("fee"),
  read(rows, notes) {
    const trades = new Map<string, { time: string; sums: Map<string, number> }>();
    const moves = new Map<string, { day: string | null; symbol: string; sum: number }>();
    for (const cell of rows) {
      // Without an id it is still waiting. It comes again, with one, once it is done.
      if (!cell("txid")?.trim()) continue;
      const time = (cell("time") ?? "").trim();
      const day = dayOf(time);
      const type = (cell("type") ?? "").trim().toLowerCase();
      const subtype = (cell("subtype") ?? "").trim().toLowerCase();
      const refid = (cell("refid") ?? "").trim();
      const symbol = krakenCoin(cell("asset"));
      const amount = signed(cell("amount"));
      const fee = signed(cell("fee"));

      if (/^(trade|spend|receive)$/.test(type)) {
        // Points that pay for fees. They can't be bought or sold.
        if (symbol === "KFEE") continue;
        const trade = trades.get(refid) ?? { time, sums: new Map<string, number>() };
        trades.set(refid, trade);
        // A fee in a third coin has a line without an amount, and is too small to look up.
        if (amount !== 0) {
          trade.sums.set(symbol, (trade.sums.get(symbol) ?? 0) + amount - fee);
        }
      } else if (type === "deposit" || type === "withdrawal") {
        // One that failed is taken back on a line of its own.
        const key = `${refid}|${symbol}`;
        const move = moves.get(key) ?? { day, symbol, sum: 0 };
        move.sum = tidy(move.sum + amount - (type === "deposit" ? fee : 0));
        moves.set(key, move);
      } else if (
        /^(staking|dividend|reward|invite bonus)$/.test(type) ||
        (type === "earn" && (subtype === "reward" || (subtype === "" && fee > 0))) ||
        (type === "transfer" && (subtype === "" || subtype === "airdrop"))
      ) {
        if (amount > 0) addReward(notes, day, symbol, tidy(amount - fee), null);
        else notes.leave("other");
      } else if (/^(margin|rollover|settled)$/.test(type)) notes.leave("margin");
      else notes.leave(/^(earn|transfer)$/.test(type) ? "moved" : "other");
    }

    for (const { day, symbol, sum } of moves.values()) {
      if (sum !== 0) addMove(notes, day, symbol, Math.abs(sum), sum > 0);
    }

    // One order is often filled in many small parts, all in the same second.
    const orders = new Map<string, { day: string; sold: Side; bought: Side }>();
    for (const { time, sums } of trades.values()) {
      const day = dayOf(time);
      const sold = [...sums].filter(([, amount]) => amount < 0);
      const bought = [...sums].filter(([, amount]) => amount > 0);
      if (!day || sold.length !== 1 || bought.length !== 1) {
        notes.leave("unreadable");
        continue;
      }
      const [[from, given], [to, got]] = [sold[0], bought[0]];
      const key = [time.slice(0, 19), from, to].join("|");
      const order = orders.get(key) ?? {
        day,
        sold: { symbol: from, amount: 0 },
        bought: { symbol: to, amount: 0 },
      };
      order.sold.amount = tidy(order.sold.amount - given);
      order.bought.amount = tidy(order.bought.amount + got);
      orders.set(key, order);
    }
    for (const { day, sold, bought } of orders.values()) {
      if (isMoney(sold.symbol) && isMoney(bought.symbol)) notes.leave("dollar");
      else addSwap(notes, day, sold, bought, null);
    }
  },
};

/** The two sides of a pair as Kraken writes it: BTC/USD, SOLUSD, or XXBTZUSD for the oldest. */
function splitKrakenPair(pair: string): [string, string] | null {
  const name = pair.trim().toUpperCase();
  const [base, quote] = name.split("/");
  if (base && quote) return [krakenCoin(base), krakenCoin(quote)];
  const [, old, oldQuote] = /^(X[A-Z]{3})([XZ][A-Z]{3})$/.exec(name) ?? [];
  if (old) return [krakenCoin(old), krakenCoin(oldQuote)];
  const sides = name.endsWith("XBT")
    ? ([name.slice(0, -3), "XBT"] satisfies [string, string])
    : splitPair(name);
  return sides && [krakenCoin(sides[0]), krakenCoin(sides[1])];
}

const krakenTrades: Format = {
  source: "Kraken",
  fits: (has) => has("ordertxid") && has("pair") && has("type") && has("cost") && has("vol"),
  read(rows, notes) {
    const orders = new Map<
      string,
      { day: string; isBuy: boolean; base: string; quote: string; amount: number; total: number }
    >();
    for (const cell of rows) {
      const day = dayOf(cell("time"));
      const side = (cell("type") ?? "").trim().toLowerCase();
      const pair = splitKrakenPair(cell("pair") ?? "");
      const amount = size(cell("vol"));
      const cost = size(cell("cost"));
      if (size(cell("margin"))) {
        notes.leave("margin");
        continue;
      }
      if (!day || !pair || !amount || cost === null || !/^(buy|sell)$/.test(side)) {
        notes.leave("unreadable");
        continue;
      }
      const [base, quote] = pair;
      if (isMoney(base) && isMoney(quote)) {
        notes.leave("dollar");
        continue;
      }
      const isBuy = side === "buy";
      const fee = size(cell("fee")) ?? 0;
      const key = [cell("ordertxid"), day, base, quote, side].join("|");
      const order = orders.get(key) ?? { day, isBuy, base, quote, amount: 0, total: 0 };
      order.amount += amount;
      order.total += isBuy ? cost + fee : cost - fee;
      orders.set(key, order);
    }
    for (const { day, isBuy, base, quote, amount, total } of orders.values()) {
      const coin = { symbol: base, amount: tidy(amount) };
      const other = { symbol: quote, amount: tidy(Math.max(0, total)) };
      addSwap(notes, day, isBuy ? other : coin, isBuy ? coin : other, null);
    }
  },
};

/** The app of Crypto.com. Its exchange has other files. */
const cryptoCom: Format = {
  source: "Crypto.com",
  fits: (has) => has("timestamp (utc)") && has("transaction kind") && has("to currency"),
  read(rows, notes) {
    const isSwap =
      /^(viban_purchase|van_purchase|crypto_viban_exchange|crypto_exchange|crypto_to_van_sell_order|recurring_buy_order|trading\.limit_order\.(fiat_wallet\.sell_commit|cash_account\.purchase_commit|crypto_wallet\.exchange))$/;
    const isTrade =
      /^(crypto_purchase|dust_conversion_(de|cre)dited|trading\.crypto_purchase\..+)$/;
    const isReward =
      /interest_paid|compound_interest|stake_reward|reward_to_app|^(rewards_platform_deposit_credited|referral_bonus|referral_gift|referral_card_cashback|transfer_cashback|reimbursement|gift_card_reward|admin_wallet_credited|campaign_reward)$/;
    // Paying with coins is selling them, also in the eyes of the tax office.
    const isSpent = /^(crypto_payment|card_top_up)$/;
    for (const cell of rows) {
      const kind = (cell("transaction kind") ?? "").trim().toLowerCase();
      const day = dayOf(cell("timestamp (utc)"));
      const symbol = clean(cell("currency"));
      const amount = size(cell("amount"));
      const isOut = (cell("amount") ?? "").trim().startsWith("-");
      const isUsd = isDollar(clean(cell("native currency")));
      const usd =
        size(cell("native amount (in usd)")) || (isUsd && size(cell("native amount"))) || null;
      if (kind === "crypto_withdrawal" || kind === "crypto_deposit") {
        addMove(notes, day, symbol, amount, kind === "crypto_deposit");
      } else if (isReward.test(kind) && !isOut) addReward(notes, day, symbol, amount, usd);
      else if (isSwap.test(kind) || isTrade.test(kind) || isSpent.test(kind)) {
        const other = clean(cell("to currency"));
        const got = size(cell("to amount"));
        const own = { symbol, amount: amount ?? 0 };
        if (!day || !symbol || !amount || (isSwap.test(kind) && (!other || !got))) {
          notes.leave("unreadable");
        } else if (isSwap.test(kind)) {
          if (isMoney(symbol) && isMoney(other)) notes.leave("dollar");
          else addSwap(notes, day, own, { symbol: other, amount: got! }, usd);
        } else if (isMoney(symbol)) notes.leave("dollar");
        else {
          const spent = isOut && isSpent.test(kind) && ({ spentAs: "paid" } as const);
          notes.add({ kind: isOut ? "SELL" : "BUY", ...spent, day, ...own, usd });
        }
      } else notes.leave(kind === "" || /transfer|deposit|withdraw/.test(kind) ? "moved" : "other");
    }
  },
};

/** What went in and out of an account in one trade, from lines that each say it of one coin. */
class Legs {
  private trades = new Map<string, { day: string | null; sums: Map<string, number> }>();

  add(key: string, day: string | null, symbol: string, amount: number) {
    const trade = this.trades.get(key) ?? { day, sums: new Map<string, number>() };
    trade.sums.set(symbol, tidy((trade.sums.get(symbol) ?? 0) + amount));
    this.trades.set(key, trade);
  }

  writeTo(notes: Notes) {
    for (const { day, sums } of this.trades.values()) {
      const side = (sign: 1 | -1): Side[] =>
        [...sums]
          .filter(([symbol, amount]) => symbol && amount * sign > 0)
          .map(([symbol, amount]) => ({ symbol, amount: Math.abs(amount) }));
      const [sold, bought] = [side(-1), side(1)];
      // With more than two coins there is no telling which one was paid with how much.
      if (!day || sold.length !== 1 || bought.length !== 1) notes.leave("unreadable");
      else if (isMoney(sold[0].symbol) && isMoney(bought[0].symbol)) notes.leave("dollar");
      else addSwap(notes, day, sold[0], bought[0], null);
    }
  }
}

/**
 * Gemini's transaction history, an Excel file. It has columns for each coin, such as
 * "BTC Amount BTC" and "Fee (USD) USD".
 */
const gemini: Format = {
  source: "Gemini",
  fits: (has) => has("symbol") && has("specification") && has("trading fee rate (bps)"),
  read(rows, notes, { heads }) {
    const columns = heads.flatMap((head) => {
      const [, coin, again] = /^(\S+) amount (\S+)$/.exec(head) ?? [];
      return coin && coin === again ? [{ head, coin, fee: `fee (${coin}) ${coin}` }] : [];
    });
    /** The number in "(0.5 ETH)". Without the coin, as an E in its name can be part of a number. */
    const count = (text: string | undefined) => signed((text ?? "").trim().split(/\s+/)[0]);
    const legs = new Legs();
    for (const [line, cell] of rows.entries()) {
      const date = (cell("date") ?? "").trim();
      // The last line has the balances, without a date.
      if (!date) continue;
      if (/^\d{1,2}[/.]\d{1,2}[/.]\d{2,4}/.test(date)) {
        throw new FileProblem(
          "The dates in this file can be read in two ways. Choose the Excel file just as you downloaded it from Gemini."
        );
      }
      const day = dayOf(date);
      const type = (cell("type") ?? "").trim().toLowerCase();
      const symbol = (cell("symbol") ?? "").trim().toUpperCase();
      const text = (cell("specification") ?? "").toLowerCase();
      if (symbol.endsWith("PERP")) notes.leave("margin");
      else if (type === "buy" || type === "sell") {
        const key = (cell("order id") ?? "").trim() || `line ${line}`;
        for (const { head, coin, fee } of columns) {
          const amount = count(cell(head));
          const paid = Math.abs(count(cell(fee)));
          if (amount || paid) legs.add(key, day, clean(coin), amount - paid);
        }
      } else if (type === "credit" || type === "debit") {
        const coin = symbol.toLowerCase();
        const amount = Math.abs(count(cell(`${coin} amount ${coin}`)));
        const isIn = type === "credit";
        if (isIn && /reward|interest/.test(text)) {
          addReward(notes, day, clean(symbol), amount, null);
        } else if (/earn|staking/.test(text)) notes.leave("moved");
        else addMove(notes, day, clean(symbol), amount, isIn);
      } else notes.leave("other");
    }
    legs.writeTo(notes);
  },
};

/** The day of a time, for files that aren't in UTC and say so above the table, as "UTC+8". */
function zonedDay({ above }: About) {
  const hours = Number(/UTC\s*([+-]\d{1,2})/.exec(above)?.[1] ?? 0);
  return (text: string | undefined) => {
    const [, day, time] = /(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/.exec(text ?? "") ?? [];
    const at = hours && day ? Date.parse(`${day}T${time}Z`) : NaN;
    return Number.isNaN(at) ? dayOf(text) : dayOf(new Date(at - hours * 3_600_000).toISOString());
  };
}

/** OKX's trading history. Each order has lines for what came in and what went out, fee included. */
const okxTrades: Format = {
  source: "OKX",
  fits: (has) => has("order id") && has("trade type") && has("balance change"),
  read(rows, notes, about) {
    const day = zonedDay(about);
    const legs = new Legs();
    for (const cell of rows) {
      const type = (cell("trade type") ?? "").trim().toLowerCase();
      const change = signed(cell("balance change"));
      const order = (cell("order id") ?? "").trim();
      if (type === "spot") {
        const symbol = clean(cell("balance unit", "unit"));
        if (change && order) legs.add(order, day(cell("time")), symbol, change);
        else if (change) notes.leave("unreadable");
      } else if (/margin|swap|future|perpetual|option|expiry/.test(type)) notes.leave("margin");
      else notes.leave(/transfer/.test(type) ? "moved" : "other");
    }
    legs.writeTo(notes);
  },
};

/** What OKX gave until a few years ago: one line for each trade, with "-0.6 USDT" as the fee. */
const okxOldTrades: Format = {
  source: "OKX",
  fits: (has) => has("trade time") && has("pairs") && has("total") && has("fee"),
  read(rows, notes, about) {
    const day = zonedDay(about);
    const legs = new Legs();
    for (const [line, cell] of rows.entries()) {
      const [base, quote] = (cell("pairs") ?? "").trim().split(/[-_/]/);
      const amount = signed(cell("amount"));
      const total = size((cell("total") ?? "").trim().split(/\s+/)[0]);
      const [fee, feeCoin] = (cell("fee") ?? "").trim().split(/\s+/);
      if (!base || !quote || !amount || !total) {
        notes.leave("unreadable");
        continue;
      }
      const key = (cell("order id", "trade id") ?? "").trim() || `line ${line}`;
      const at = day(cell("trade time"));
      legs.add(key, at, clean(base), amount);
      legs.add(key, at, clean(quote), amount > 0 ? -total : total);
      if (feeCoin && size(fee)) legs.add(key, at, clean(feeCoin), -size(fee)!);
    }
    legs.writeTo(notes);
  },
};

/** OKX's list of what went in and out of the account that isn't for trading. */
const okxFunding: Format = {
  source: "OKX",
  fits: (has) => has("before balance") && has("after balance") && has("symbol"),
  read(rows, notes, about) {
    const day = zonedDay(about);
    const legs = new Legs();
    for (const cell of rows) {
      const type = (cell("type") ?? "").trim().toLowerCase();
      const symbol = clean(cell("symbol"));
      const change = signed(cell("amount"));
      const time = cell("time");
      if (/^(deposit|withdrawal)$/.test(type)) {
        addMove(notes, day(time), symbol, Math.abs(change), type === "deposit");
      } else if (/subscri|redem|redeem|transfer|^(from|to|stake|unstake)\b/.test(type)) {
        notes.leave("moved");
      } else if (/yield|distribution|reward|airdrop|rebate|interest|bonus/.test(type)) {
        if (change > 0) addReward(notes, day(time), symbol, change, null);
        else notes.leave("other");
      } else if (/convert/.test(type)) legs.add((time ?? "").trim(), day(time), symbol, change);
      else notes.leave("other");
    }
    legs.writeTo(notes);
  },
};

/** Which spot trade of Bybit a line is part of. The same in both of its files, so none counts twice. */
const bybitKey = (cell: Cells, pair: string, time: string) =>
  [cell(pair), cell("direction"), cell(time)].map((c) => (c ?? "").trim().toUpperCase()).join("|");

/** What changed in Bybit's trading account. "Change" is what is left after the fee. */
const bybitTrading: Format = {
  source: "Bybit",
  fits: (has) => has("currency") && has("contract") && has("change") && has("wallet balance"),
  read(rows, notes) {
    const legs = new Legs();
    for (const cell of rows) {
      const type = (cell("type") ?? "").trim().toUpperCase();
      const action = (cell("action") ?? "").trim().toUpperCase();
      const symbol = clean(cell("currency"));
      const change = signed(cell("change"));
      const day = dayOf(cell("time(utc)"));
      const isPlain = action === "--" || action === "";
      if (type === "TRADE" && isPlain) {
        // A fee in a third coin has a line without a quantity, and is too small to look up.
        if (size(cell("quantity"))) {
          legs.add(bybitKey(cell, "contract", "time(utc)"), day, symbol, change);
        }
      } else if (type === "--" && isPlain) {
        legs.add(`convert ${cell("time(utc)")}`, day, symbol, change);
      } else if (/TRANSFER/.test(type)) notes.leave("moved");
      else if (/TRADE|SETTLEMENT|DELIVERY|LIQUIDATION|INTEREST/.test(type)) notes.leave("margin");
      else if (/AIRDROP|BONUS|REWARD/.test(type) && change > 0) {
        addReward(notes, day, symbol, change, null);
      } else notes.leave("other");
    }
    legs.writeTo(notes);
  },
};

/** Bybit's spot trades. The fee is always in the coin that came in. */
const bybitSpot: Format = {
  source: "Bybit",
  fits: (has) => has("spot pairs") && has("filled value") && has("filled quantity"),
  read(rows, notes) {
    const legs = new Legs();
    for (const cell of rows) {
      const pair = splitPair(cell("spot pairs") ?? "");
      const isBuy = (cell("direction") ?? "").trim().toUpperCase() === "BUY";
      const amount = size(cell("filled quantity"));
      const total = size(cell("filled value"));
      const fee = size(cell("fees")) ?? 0;
      const time = cell("timestamp (utc+0)", "timestamp (utc)");
      if (!pair || !amount || !total) {
        notes.leave("unreadable");
        continue;
      }
      const key = bybitKey(cell, "spot pairs", "timestamp (utc+0)");
      legs.add(key, dayOf(time), clean(pair[0]), isBuy ? amount - fee : -amount);
      legs.add(key, dayOf(time), clean(pair[1]), isBuy ? -total : total - fee);
    }
    legs.writeTo(notes);
  },
};

/** What went in and out of Bybit's funding account. */
const bybitFunding: Format = {
  source: "Bybit",
  fits: (has) => has("date & time(utc)") && has("coin") && has("qty") && has("type"),
  read(rows, notes) {
    const legs = new Legs();
    for (const cell of rows) {
      const type = (cell("type") ?? "").trim().toLowerCase();
      const text = `${type} ${(cell("description") ?? "").toLowerCase()}`;
      const time = cell("date & time(utc)");
      const day = dayOf(time);
      const symbol = clean(cell("coin"));
      const change = signed(cell("qty"));
      if (/transfer/.test(type)) notes.leave("moved");
      else if (/buy crypto|one-click buy/.test(text) && change > 0 && !isMoney(symbol)) {
        // It doesn't say what was paid, so that day's price has to do.
        if (day) notes.add({ kind: "BUY", day, symbol, amount: change, usd: null });
        else notes.leave("unreadable");
      } else if (/^(deposit|withdraw(al)?)$/.test(type)) {
        addMove(notes, day, symbol, Math.abs(change), type === "deposit");
      } else if (/convert/.test(text)) legs.add((time ?? "").trim(), day, symbol, change);
      else if (/subscri|redem|redeem|stake\b/.test(text)) notes.leave("moved");
      else if (/airdrop|reward|interest|yield|bonus|rebate/.test(text) && change > 0) {
        addReward(notes, day, symbol, change, null);
      } else notes.leave(isMoney(symbol) ? "moved" : "other");
    }
    legs.writeTo(notes);
  },
};

/** What Folioheron writes, and simple enough to make by hand in any spreadsheet. */
const plain: Format = {
  source: "your file",
  fits: (has) =>
    has("date", "day") &&
    has("type", "side", "kind") &&
    has("coin", "symbol", "asset") &&
    has("amount", "quantity"),
  read(rows, notes, { decimalComma }) {
    for (const cell of rows) {
      const type = cell("type", "side", "kind") ?? "";
      const spentAs = /\b(spent|spend)\b/i.test(type)
        ? "paid"
        : /\bgave away\b/i.test(type)
          ? "gift"
          : null;
      const isSale = spentAs !== null || /\b(sell|sold|sale)\b/i.test(type);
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
        ...(spentAs ? { spentAs } : {}),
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

const FORMATS = [
  coinbase,
  binanceTrades,
  binanceConverts,
  binanceStatement,
  krakenLedger,
  krakenTrades,
  cryptoCom,
  gemini,
  okxTrades,
  okxOldTrades,
  okxFunding,
  bybitTrading,
  bybitSpot,
  bybitFunding,
  plain,
];

/** Read a table, or null when it isn't one Folioheron knows. */
export function readTradeTable(table: string[][], decimalComma = false): TradeFile | null {
  // Coinbase starts with a few lines about the account.
  for (const [at, row] of table.slice(0, 20).entries()) {
    const heads = row.map((c) => c.trim().toLowerCase());
    const has = (...names: string[]) => names.some((name) => heads.includes(name));
    const format = FORMATS.find((f) => f.fits(has));
    if (!format) continue;

    const trades: FoundTrade[] = [];
    const moves: FoundMove[] = [];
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
    const move = (found: FoundMove) => void moves.push(found);
    const above = table.slice(0, at).flat().join(" ");
    format.read(lines, { add, move, leave }, { decimalComma, heads, above });
    if (format === binanceStatement && trades.length === 0 && moves.length === 0) {
      throw new FileProblem(
        "That's Binance's list of every movement. It has no rewards, deposits or withdrawals of coins in it, and doesn't say what trades cost. Under Orders, open Trade History and export that instead."
      );
    }
    return {
      source: format.source,
      isExchange: format !== plain,
      trades,
      moves,
      left: [...counts].map(([reason, count]) => ({ reason: REASONS[reason], count })),
    };
  }
  return null;
}

const UNKNOWN =
  "Folioheron doesn't know this kind of file. The list above says which one to download from your exchange. A table with the columns Date, Type, Coin, Amount and Total works too.";

/** Read the text of a file, whatever it turns out to be. Throws a FileProblem when it is of no use. */
export function readTradeFile(text: string): TradeFile {
  const body = text.replace(/^\uFEFF/, "");
  const top = body.slice(0, 5000);
  const often = (char: string) => top.split(char).length;
  const separator = [",", ";", "\t"].reduce((a, b) => (often(b) > often(a) ? b : a));
  const found = readTradeTable(parseTable(body, separator), separator === ";");
  if (!found) throw new FileProblem(UNKNOWN);
  return found;
}

/** Read a file someone chose, which can also be an Excel file. */
export async function openTradeFile(file: Blob): Promise<TradeFile> {
  if ((await file.slice(0, 2).text()) !== "PK") return readTradeFile(await file.text());
  // Only fetched when it is needed.
  const { default: readExcel } = await import("read-excel-file/universal-single-thread");
  const sheets = await readExcel(file).catch(() => {
    throw new FileProblem("That's a zip file. Unpack it, and choose the file that was in it.");
  });
  for (const { data } of sheets) {
    const table = data.map((row) =>
      row.map((cell) => (cell instanceof Date ? cell.toISOString() : String(cell ?? "")))
    );
    const found = readTradeTable(table);
    if (found) return found;
  }
  throw new FileProblem(UNKNOWN);
}
