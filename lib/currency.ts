/** What amounts are shown in. Folioheron counts in dollars, and turns them into this at the end. */
export interface Currency {
  /** Such as "EUR". */
  code: string;
  /** How much of it one US dollar is. */
  perUsd: number;
}

export const DOLLARS: Currency = { code: "USD", perUsd: 1 };

/** On this device, like the language. */
export const CURRENCY_COOKIE = "nexus-currency";

/** Those that the market service has a rate for, and that people pay with. */
export const CURRENCIES = (
  "USD EUR GBP MXN CAD BRL ARS CLP COP PEN CRC DOP GTQ HNL UYU BOB JMD " +
  "AED AMD AUD AZN BAM BDT BGN BHD CHF CNY CZK DKK EGP ETB GEL GHS HKD HUF IDR ILS INR ISK JOD " +
  "JPY KES KRW KWD KZT LBP LKR MAD MMK MYR NGN NOK NZD PHP PKR PLN RON RSD RUB SAR SEK SGD THB " +
  "TRY TWD UAH UGX UZS VND XAF XOF ZAR ZMW"
).split(" ");

export const readCurrency = (value: string | undefined): string =>
  CURRENCIES.find((code) => code === value) ?? DOLLARS.code;
