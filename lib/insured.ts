import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { BACKUP_TEST } from "@/lib/backup-test";
import type { Case } from "@/lib/cases";
import { FUNDS_PAGE } from "@/lib/funds";
import { SAFETY } from "@/lib/safety-steps";
import { STABLECOINS } from "@/lib/stable-list";

export const INSURED = "/market/is-it-insured";
/** The last day someone looked up what is covered. */
export const INSURED_CHECKED = "2026-12-31";

const FDIC = {
  name: "FDIC",
  url: "https://www.fdic.gov/news/fact-sheets/crypto-fact-sheet-7-28-22.html",
};
const COINBASE = { name: "Coinbase", url: "https://www.coinbase.com/legal/insurance" };

export const INSURED_CASES: Case[] = [
  {
    id: "exchange",
    text: "Coins at an exchange",
    tone: "stop",
    title: "Not like money at a bank",
    answer:
      "No state insurance pays if the exchange fails. Some exchanges have a policy of their own against break-ins, but only for a part of all coins.",
    steps: [
      "That policy is for a theft from the exchange. If someone gets in with your password, it normally pays nothing.",
      "Look for the word insurance on the website of your exchange, and read what isn't covered.",
      "Only keep there what you want to trade soon.",
      "Turn on two-step login with an app or a passkey, as this is the part you can do yourself.",
    ],
    link: { href: SAFETY, label: "Crypto safety checklist" },
    sources: [COINBASE, FDIC],
  },
  {
    id: "cash",
    text: "Dollars at an exchange",
    tone: "careful",
    title: "Perhaps, but not against everything",
    answer:
      "In the US, dollars that the exchange keeps at an insured bank can be covered up to $250,000. That only pays if the bank fails, and not if the exchange does.",
    steps: [
      "Look up on the website of your exchange where it keeps dollars, and whether it says so clearly.",
      "Part of it may be in funds instead of a bank. That part isn't covered.",
      "Do you have other money at the same bank? It counts towards the same limit.",
      "Send dollars you don't need soon back to your own bank.",
    ],
    link: { href: ACCOUNT_LOCKED, label: "My exchange locked my account" },
    sources: [FDIC],
  },
  {
    id: "wallet",
    text: "Coins in a wallet of my own",
    tone: "stop",
    title: "Nobody pays if they are stolen or lost",
    answer:
      "There is no company behind it that could pay. Your protection is your recovery phrase, and that nobody else sees it.",
    steps: [
      "Write the phrase on paper or metal, and keep it in two safe places.",
      "Never type it into a website, and never send it to anyone.",
      "With larger amounts, use a hardware wallet.",
      "Special insurers cover large amounts for a yearly price. Mistakes of your own are usually left out.",
    ],
    link: { href: BACKUP_TEST, label: "Would my backup work?" },
  },
  {
    id: "home",
    text: "I have home insurance",
    tone: "stop",
    title: "It almost never pays for coins",
    answer:
      "Most policies only cover things you can touch. In 2024, a US court decided that stolen coins aren't such a thing. Of about $170,000, the insurer paid $500.",
    steps: [
      "Search your policy for the words cryptocurrency, digital and money.",
      "Ask your insurer in writing whether stolen coins are covered, and up to how much.",
      "A stolen hardware wallet may be covered as a device, but not the coins behind it.",
      "Were you robbed? Report it to the police and your insurer anyway, as other things may be covered.",
    ],
    sources: [
      {
        name: "Insurance Journal",
        url: "https://www.insurancejournal.com/news/east/2024/10/29/798820.htm",
      },
    ],
  },
  {
    id: "stable",
    text: "Digital dollars, such as USDC",
    tone: "stop",
    title: "Not insured, even though it says dollar",
    answer:
      "A company promises to give you a dollar for each one. If it can't, no state insurance steps in.",
    steps: [
      "Only use large ones whose reserves are checked and published.",
      "Don't keep all your savings in one of them.",
      "Does someone offer insured digital dollars? Look up the bank behind them yourself.",
      "Money you can't do without belongs in an insured bank account.",
    ],
    link: { href: STABLECOINS, label: "Are stablecoins at $1?" },
    sources: [FDIC],
  },
  {
    id: "fund",
    text: "A Bitcoin or Ether fund at my broker",
    tone: "careful",
    title: "The shares are protected, but not their price",
    answer:
      "In the US, SIPC steps in if a broker fails and your shares are missing, up to $500,000. If the price of Bitcoin falls, or the fund loses coins, it pays nothing.",
    steps: [
      "Look on your broker's website for the words Member SIPC.",
      "Coins you buy directly at a broker usually aren't covered, even in the same app.",
      "Look up who keeps the coins for the fund. It says so in its papers.",
    ],
    link: { href: FUNDS_PAGE, label: "A Bitcoin fund or the coin itself?" },
    sources: [{ name: "SIPC", url: "https://www.sipc.org/for-investors/what-sipc-protects" }],
  },
];

export const INSURED_WORDS = [
  "“Insured” without a name means nothing. Ask who pays, for what, and up to how much.",
  "In the UK and the EU, the schemes that protect savings don't cover coins either.",
  "Did someone call or write to offer you insurance for your wallet? That is a scam if they ask for your recovery phrase or want you to move your coins.",
  "Insurance never pays because a price fell.",
];
