export const TOO_GOOD = "/market/too-good";

/** The last day someone looked up the usual rates below. */
export const USUAL_CHECKED = "2026-12-31";

export const EVERY = [
  { id: "day", text: "A day", times: 365 },
  { id: "week", text: "A week", times: 52 },
  { id: "month", text: "A month", times: 12 },
  { id: "year", text: "A year", times: 1 },
] as const;
export type Every = (typeof EVERY)[number]["id"];

/** What is usual, in percent a year. */
export const USUAL_RATES = [
  { text: "Lending to the US government for three months", rate: 4.5 },
  { text: "Lending out digital dollars at a large service", rate: 3.6 },
  { text: "Staking ether", rate: 2.8 },
];

/** Offers that many people believed, as the authorities described them later. */
export const FAILED_OFFERS = [
  {
    name: "BitConnect",
    text: "Up to 40% a month. It closed in 2018, and US authorities say it took about $2 billion.",
    url: "https://www.sec.gov/newsroom/press-releases/2021-172",
  },
  {
    name: "Anchor (Terra)",
    text: "Almost 20% a year on a digital dollar. In May 2022, that dollar became nearly worthless within days.",
    url: "https://www.sec.gov/newsroom/press-releases/2023-32",
  },
  {
    name: "Celsius",
    text: "Up to 18% a year. In June 2022, nobody could take anything out any more, and it went bankrupt.",
    url: "https://www.ftc.gov/news-events/news/press-releases/2023/07/ftc-reaches-settlement-crypto-platform-celsius-network-charges-former-executives-duping-consumers",
  },
];

export const OFFER_ALERT =
  "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/investor-alert-watch-out-fraudulent-digital-asset-and-crypto-trading-websites";

const USUAL = 6;
const HIGH = 20;
export const MAX_OFFER = 1000;
export const isOffer = (percent: number) => percent > 0 && percent <= MAX_OFFER;

export interface Offer {
  /** In percent a year, with interest on the interest. */
  yearly: number;
  level: "usual" | "high" | "extreme";
}

/** What a promise comes to in a year, when what it pays stays in. */
export function yearlyOffer(percent: number, every: Every): Offer {
  const { times } = EVERY.find((e) => e.id === every)!;
  const yearly = ((1 + percent / 100) ** times - 1) * 100;
  return { yearly, level: yearly <= USUAL ? "usual" : yearly <= HIGH ? "high" : "extreme" };
}
