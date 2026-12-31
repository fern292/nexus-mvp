export const ON_THIS_DAY = "/market/on-this-day";
/** Nobody has a price for the years before. */
export const FIRST_PRICED = "2013-05-01";

export interface PastEvent {
  day: string;
  /** In English, which is also the key of each translation. */
  text: string;
}

/** The oldest first. Only what is beyond doubt, with the day it was in most of the world. */
export const EVENTS: PastEvent[] = [
  { day: "2008-08-18", text: "The website bitcoin.org was registered." },
  { day: "2008-10-31", text: "Satoshi Nakamoto published the paper that describes Bitcoin." },
  { day: "2009-01-03", text: "The first Bitcoin block was made." },
  {
    day: "2009-01-12",
    text: "The first Bitcoin payment: Satoshi Nakamoto sent 10 bitcoins to Hal Finney.",
  },
  {
    day: "2010-05-22",
    text: "Two pizzas were bought for 10,000 bitcoins. Fans call it Bitcoin Pizza Day.",
  },
  { day: "2011-02-09", text: "One bitcoin cost $1 for the first time." },
  { day: "2012-11-28", text: "The first Bitcoin halving, from 50 to 25 new bitcoins a block." },
  { day: "2013-10-02", text: "US police closed Silk Road, a black market that ran on Bitcoin." },
  { day: "2014-02-28", text: "Mt. Gox, once the largest exchange, filed for bankruptcy." },
  { day: "2015-07-30", text: "Ethereum started." },
  { day: "2016-06-17", text: "The DAO, a large fund on Ethereum, was hacked." },
  { day: "2016-07-09", text: "The second Bitcoin halving, from 25 to 12.5 new bitcoins a block." },
  { day: "2016-08-02", text: "Almost 120,000 bitcoins were stolen from the exchange Bitfinex." },
  { day: "2017-08-01", text: "Bitcoin Cash split off from Bitcoin." },
  { day: "2017-12-17", text: "Bitcoin came close to $20,000, its record for three years." },
  {
    day: "2018-01-26",
    text: "Coins worth about $500 million were stolen from Coincheck in Japan.",
  },
  { day: "2019-06-18", text: "Facebook announced Libra, a coin of its own that never came." },
  {
    day: "2020-03-12",
    text: "Bitcoin lost more than a third in a day as Covid scared the markets.",
  },
  { day: "2020-05-11", text: "The third Bitcoin halving, from 12.5 to 6.25 new bitcoins a block." },
  { day: "2020-08-11", text: "MicroStrategy announced its first purchase of Bitcoin." },
  { day: "2020-12-16", text: "Bitcoin went above $20,000 for the first time." },
  { day: "2021-02-08", text: "Tesla said that it had bought Bitcoin for $1.5 billion." },
  { day: "2021-04-14", text: "Coinbase went on the stock market." },
  { day: "2021-08-05", text: "Ethereum began to destroy a part of every network fee." },
  { day: "2021-09-07", text: "Bitcoin became legal tender in El Salvador." },
  { day: "2021-09-24", text: "China declared all crypto trading illegal." },
  { day: "2021-10-19", text: "The first US fund that follows Bitcoin futures started." },
  { day: "2021-11-10", text: "Bitcoin reached about $69,000, its record for more than two years." },
  { day: "2022-05-09", text: "The stablecoin TerraUSD fell far below $1 and never came back." },
  { day: "2022-06-12", text: "The lender Celsius stopped paying out its customers." },
  { day: "2022-09-15", text: "Ethereum stopped mining and moved to staking, known as the Merge." },
  { day: "2022-11-11", text: "The exchange FTX filed for bankruptcy." },
  { day: "2023-03-11", text: "The stablecoin USDC fell below $0.90 for a short time." },
  { day: "2023-07-13", text: "A US judge ruled that XRP sold on exchanges is no security." },
  { day: "2023-11-21", text: "Binance pleaded guilty in the US and its founder stepped down." },
  { day: "2024-01-10", text: "The US allowed funds that hold Bitcoin." },
  { day: "2024-03-28", text: "Sam Bankman-Fried, the founder of FTX, got 25 years in prison." },
  {
    day: "2024-04-20",
    text: "The fourth Bitcoin halving, from 6.25 to 3.125 new bitcoins a block.",
  },
  { day: "2024-07-23", text: "Funds that hold ether started trading in the US." },
  { day: "2024-12-05", text: "Bitcoin went above $100,000 for the first time." },
  { day: "2025-02-21", text: "Ether worth about $1.5 billion was stolen from the exchange Bybit." },
  { day: "2025-03-06", text: "The US president ordered a national Bitcoin reserve." },
  { day: "2025-05-07", text: "Ethereum got its large update called Pectra." },
  { day: "2025-07-18", text: "The US got its first law for stablecoins, the GENIUS Act." },
  { day: "2025-10-06", text: "Bitcoin went above $126,000, a new record." },
  { day: "2025-10-10", text: "More borrowed bets were wiped out in a day than ever before." },
];

/** Whether it is a day of some year, written as 02-29. */
export function isMonthDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d\d-\d\d$/.test(value)) return false;
  // 2024 had a February 29.
  const date = new Date(`2024-${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(5, 10) === value;
}

/** This day in every year there is a price for and that is over, the oldest first. */
export function pastDays(monthDay: string, today: string): string[] {
  const days: string[] = [];
  for (let year = Number(FIRST_PRICED.slice(0, 4)); year <= Number(today.slice(0, 4)); year++) {
    const day = `${year}-${monthDay}`;
    const isReal = monthDay !== "02-29" || year % 4 === 0;
    if (isReal && day >= FIRST_PRICED && day < today) days.push(day);
  }
  return days;
}

/** What happened on that day of the year, and the days closest to it on which something did. */
export function eventsOn(monthDay: string) {
  const dates = [...new Set(EVENTS.map(({ day }) => day.slice(5)))].sort();
  return {
    events: EVENTS.filter(({ day }) => day.slice(5) === monthDay),
    // The year goes round.
    before: dates.findLast((date) => date < monthDay) ?? dates[dates.length - 1],
    after: dates.find((date) => date > monthDay) ?? dates[0],
  };
}

export interface DayAnswer {
  day: string;
  nowUsd: number;
  /** The latest first. */
  years: Array<{ day: string; usd: number }>;
}
