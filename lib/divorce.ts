import { ACCOUNTANT } from "@/lib/accountant-page";
import type { Case } from "@/lib/cases";
import { MOVE_OFF } from "@/lib/move-off-exchange";

export const DIVORCE = "/market/divorce";
/** The last day someone looked up the rules below. */
export const DIVORCE_CHECKED = "2026-12-31";

const IRS = { name: "IRS", url: "https://www.irs.gov/publications/p504" };

export const DIVORCE_CASES: Case[] = [
  {
    id: "start",
    text: "We are only starting",
    tone: "careful",
    title: "Write everything down before anything moves",
    answer:
      "Coins usually count like any other property. Which ones are shared depends on where you live and on when they were bought.",
    steps: [
      "Make a list of all coins on one day: which ones, how many, where they are, and what they are worth.",
      "Download all purchases and sales from every exchange, for all the years you were together.",
      "Don't sell, move or hide anything without your lawyer. Many courts forbid it, and everyone can see it later.",
      "Do you share a wallet, or does the other person know the recovery phrase? Agree in writing who may touch it.",
    ],
    link: { href: ACCOUNTANT, label: "A folder for your accountant" },
  },
  {
    id: "hidden",
    text: "I think the other person has coins they don't mention",
    tone: "careful",
    title: "Coins leave traces",
    answer:
      "Almost everyone buys them with money from a bank. From there, an expert can often follow them from one wallet to the next.",
    steps: [
      "Look for payments to exchanges in your shared bank and card statements.",
      "Look at your shared tax returns. In the US, the first page asks about digital assets.",
      "Tell your lawyer. A court can order the other person and the exchange to show the accounts.",
      "Don't open their phone, email or wallet in secret. That can be a crime, and can hurt your case.",
    ],
  },
  {
    id: "split",
    text: "We are deciding who gets what",
    tone: "careful",
    title: "The same worth isn't always the same share",
    answer:
      "Two people can each get $10,000 in coins. If one half was bought for $9,000 and the other for $1,000, the second one brings a much larger tax bill.",
    steps: [
      "Ask for each part what was once paid for it, and compare what is left after tax.",
      "Agree on the day and the source of the price, because prices move a lot before a divorce is over.",
      "Splitting each coin in the same way is often the fairest. Then nobody carries more risk than the other.",
      "Put coins that are staked, lent out or locked on the list as well, with the day they come free.",
    ],
    sources: [IRS],
  },
  {
    id: "receive",
    text: "I am getting coins from the other person",
    tone: "careful",
    title: "In the US, you also take over the old purchase price",
    answer:
      "Getting the coins usually isn't taxed there. But when you sell, you pay tax on the whole gain since the other person bought them.",
    steps: [
      "Ask for the day and the price of each purchase. In the US, the other person has to give you those records.",
      "Make a wallet or an account of your own first. Never take over a wallet whose recovery phrase someone else knows.",
      "Ask for a small amount first, and then the rest.",
      "Keep the agreement and the links to the payments with your tax papers.",
    ],
    link: { href: MOVE_OFF, label: "Move my coins off an exchange" },
    sources: [IRS],
  },
  {
    id: "give",
    text: "I am giving coins to the other person",
    tone: "careful",
    title: "Send the coins, and think twice before you sell them",
    answer:
      "In the US, handing coins over because of the divorce usually isn't taxed. If you sell them first and share the money, it is.",
    steps: [
      "Do it within the time in your agreement. In the US, the first year after the divorce is the simplest.",
      "Does the other person live outside the US? Ask a tax adviser first, as this rule may not count then.",
      "Have the address confirmed by phone, and send a small amount first. Nobody can undo a payment in crypto.",
      "Hand over the records of what you paid, and keep a copy.",
    ],
    sources: [IRS],
  },
  {
    id: "after",
    text: "We are already divorced",
    tone: "good",
    title: "Close the doors that are still open",
    answer: "Someone who once knew your phrase or your passwords may still know them.",
    steps: [
      "Did the other person ever see your recovery phrase? Make a new wallet, and send your coins there.",
      "Change the passwords of your email and your exchanges, and sign out all other devices.",
      "Remove their phone number and email from your accounts.",
      "Change who gets your coins if you die, in your will and with your exchange.",
    ],
  },
];

export const DIVORCE_LIST = [
  "Every exchange account, with the name on it",
  "Every wallet: apps, hardware wallets, and old ones too",
  "How many of each coin on the agreed day, and its price",
  "When each was bought, for how much, and with whose money",
  "Coins that are staked, lent out or locked, and loans against them",
  "NFTs, and shares in crypto funds",
];
