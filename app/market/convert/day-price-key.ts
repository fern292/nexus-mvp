/** Where the price of a coin on a day comes from, with the exchange rate of that day. */
export const dayPriceKey = (coin: string, code: string, day: string) =>
  `/api/market/coins/${encodeURIComponent(coin)}/price?${new URLSearchParams({ day, currency: code })}`;
