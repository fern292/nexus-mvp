export const EXCHANGE_FEES = "/market/exchange-fees";
/** The last day someone went through the list and its sources. */
export const FEES_CHECKED = "2026-12-31";

/** What a beginner pays, in percent of the purchase. Those who trade a lot pay less. */
export interface ExchangeFee {
  id: string;
  /** With the name of its trading screen, where that has one. */
  name: string;
  /** Who it is for. In English, which is also the key of each translation. */
  area: string;
  /** For buying at once on the trading screen. */
  atOnce: number;
  /** For naming a price there and waiting until someone sells. */
  waiting: number;
  /** For the simple screen, where one number is named for that. */
  easy: number | null;
  source: string;
}

/** Every line was checked with the page it names. */
export const EXCHANGES: ExchangeFee[] = [
  {
    id: "binance",
    name: "Binance",
    area: "Not for people in the United States",
    atOnce: 0.1,
    waiting: 0.1,
    easy: null,
    source: "https://www.binance.com/en/fee/trading",
  },
  {
    id: "binance-us",
    name: "Binance.US",
    area: "In the United States",
    atOnce: 0.02,
    waiting: 0,
    easy: null,
    source: "https://www.binance.us/fees",
  },
  {
    id: "bitso",
    name: "Bitso",
    area: "In Latin America",
    atOnce: 0.78,
    waiting: 0.6,
    easy: null,
    source: "https://bitso.com/fees",
  },
  {
    id: "bitstamp",
    name: "Bitstamp",
    area: "In many countries",
    atOnce: 0.4,
    waiting: 0.3,
    easy: null,
    source: "https://www.bitstamp.net/fee-schedule/",
  },
  {
    id: "bitvavo",
    name: "Bitvavo",
    area: "In Europe",
    atOnce: 0.25,
    waiting: 0.15,
    easy: null,
    source: "https://bitvavo.com/en/fees",
  },
  {
    id: "coinbase-us",
    name: "Coinbase Advanced",
    area: "In the United States",
    atOnce: 0.9,
    waiting: 0.5,
    easy: null,
    source: "https://www.coinbase.com/advanced-vip",
  },
  {
    id: "coinbase-eu",
    name: "Coinbase Advanced",
    area: "In the EU and the UK",
    atOnce: 0.5,
    waiting: 0.25,
    easy: null,
    source: "https://www.coinbase.com/advanced-vip",
  },
  {
    id: "coinbase-other",
    name: "Coinbase Advanced",
    area: "In Brazil, India and some other countries",
    atOnce: 0.1,
    waiting: 0.09,
    easy: null,
    source: "https://www.coinbase.com/advanced-vip",
  },
  {
    id: "crypto-com",
    name: "Crypto.com Exchange",
    area: "In many countries",
    atOnce: 0.5,
    waiting: 0.25,
    easy: null,
    source: "https://crypto.com/exchange/document/fees-limits",
  },
  {
    id: "gemini",
    name: "Gemini ActiveTrader",
    area: "In the United States and some other countries",
    atOnce: 1.2,
    waiting: 0.6,
    easy: null,
    source: "https://www.gemini.com/fees/activetrader-fee-schedule",
  },
  {
    id: "kraken",
    name: "Kraken Pro",
    area: "In many countries",
    atOnce: 0.8,
    waiting: 0.4,
    easy: 1,
    source: "https://www.kraken.com/pro/fees",
  },
  {
    id: "mercado-bitcoin",
    name: "Mercado Bitcoin",
    area: "In Brazil",
    atOnce: 0.7,
    waiting: 0.3,
    easy: 2,
    source: "https://www.mercadobitcoin.com.br/taxas-contas-limites",
  },
];

export interface ExchangeCost extends ExchangeFee {
  /** The same three, in money. */
  cost: { atOnce: number; waiting: number; easy: number | null };
}

const partOf = (amount: number, percent: number) => (amount * percent) / 100;

/** What each of them keeps of a purchase, the cheapest for buying at once first. */
export const compareExchanges = (amount: number): ExchangeCost[] =>
  EXCHANGES.map((exchange) => ({
    ...exchange,
    cost: {
      atOnce: partOf(amount, exchange.atOnce),
      waiting: partOf(amount, exchange.waiting),
      easy: exchange.easy === null ? null : partOf(amount, exchange.easy),
    },
  })).sort((a, b) => a.atOnce - b.atOnce || a.name.localeCompare(b.name));
