export const TRUST_EXCHANGE = "/market/trust-exchange";
/** The last day someone opened each of the registers below. */
export const TRUST_CHECKED = "2026-12-31";

export interface TrustSign {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  /** Why it matters, or how to find out. */
  why: string;
}

/** One of these is enough to stay away. */
export const BAD_SIGNS: TrustSign[] = [
  {
    id: "stranger",
    text: "Someone I only know online told me about it",
    why: "That is how most fake exchanges find their victims. They look real, and even show you a profit.",
  },
  {
    id: "pay",
    text: "I have to pay a fee or a tax before I can take money out",
    why: "A real exchange takes its fee from what you have there. This is always a scam.",
  },
  {
    id: "promise",
    text: "It promises a fixed profit, or that I can't lose",
    why: "Nobody can promise that with crypto.",
  },
  {
    id: "link",
    text: "I have to install its app from a link, and not from the official app store",
    why: "Such an app can show you any number it likes, and it can spy on your phone.",
  },
  {
    id: "warning",
    text: "An authority has warned about it",
    why: "Authorities only publish a warning once they have good reasons.",
  },
];

export const GOOD_SIGNS: TrustSign[] = [
  {
    id: "register",
    text: "I found it in my country's official register",
    why: "Look up the company behind it in the register itself. What its own website says about a license proves nothing.",
  },
  {
    id: "company",
    text: "I know which company runs it, and in which country",
    why: "It has to be in its terms, with an address. If you can't find it, nobody is there to complain to.",
  },
  {
    id: "years",
    text: "It has been around for several years",
    why: "Look for news about it from more than three years ago. Most fake exchanges only last some months.",
  },
  {
    id: "fees",
    text: "I know what buying, selling and taking money out costs",
    why: "Look for the list of fees before you sign up. A missing one is a bad sign.",
  },
  {
    id: "login",
    text: "It lets me sign in with an app or a passkey",
    why: "Codes by text message alone aren't enough to protect money.",
  },
  {
    id: "test",
    text: "I sent a small amount there and got it back",
    why: "Try it with a little money first, all the way back to your bank. It's no proof, as scammers pay out small amounts too.",
  },
];

export type Trust = "stop" | "good" | "careful" | "none";

export function judgeExchange(ticked: ReadonlySet<string>) {
  const bad = BAD_SIGNS.filter(({ id }) => ticked.has(id));
  const missing = GOOD_SIGNS.filter(({ id }) => !ticked.has(id));
  const trust: Trust =
    bad.length > 0 ? "stop" : missing.length === 0 ? "good" : ticked.size > 0 ? "careful" : "none";
  return { trust, bad, missing };
}

/** The names aren't translated. */
export const REGISTERS = [
  {
    name: "ESMA",
    url: "https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica",
    text: "For the EU. Since July 2026, an exchange needs a license to serve people there.",
  },
  {
    name: "FCA",
    url: "https://register.fca.org.uk/s/search?predefined=CA",
    text: "For the UK. It also shows firms that used to be on the list, so look at the status.",
  },
  {
    name: "FinCEN",
    url: "https://www.fincen.gov/msb-registrant-search",
    text: "For the US. Being on it only means that the company signed up, not that someone checked it.",
  },
];

export const TRUST_NOTES = [
  "Even a good exchange can fail or be robbed. Only keep there what you want to trade soon.",
  "“Proof of reserves” shows which coins it had on one day. It doesn't show what it owes.",
  "Stars in an app store and nice comments can be bought. Look for what people write about taking money out.",
  "Type the address yourself. Ads above the search results sometimes lead to copies.",
];
