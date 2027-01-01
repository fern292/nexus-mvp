import type { Case } from "@/lib/cases";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { SCAMMED } from "@/lib/scammed";

export const BANKRUPT = "/market/exchange-bankrupt";
/** The last day someone looked up what came back. */
export const BANKRUPT_CHECKED = "2026-12-31";

export const BANKRUPT_CASES: Case[] = [
  {
    id: "now",
    text: "It just stopped paying out",
    tone: "careful",
    title: "Save your proof today",
    answer:
      "The website may be gone tomorrow. What you can show later decides how easily you get your share.",
    steps: [
      "Take pictures of your balance for each coin, with the date, and download your full history.",
      "Save emails about your account, and the bank statements of what you paid in.",
      "Try to take your coins out once, but don't pay anyone for it.",
      "Don't send new money there, even if they promise to open again.",
      "Look up who is in charge now: a court, or someone it named. Only what they write counts.",
    ],
    link: { href: MOVE_OFF, label: "Move my coins off an exchange" },
  },
  {
    id: "claim",
    text: "I have to claim my money",
    tone: "careful",
    title: "Do it before the last day",
    answer:
      "Whoever claims too late often gets nothing. Claiming itself costs nothing, and you don't need a lawyer for a normal account.",
    steps: [
      "Find the official page through the website of the court, or through the company's own address that you typed yourself.",
      "Look whether your claim is already listed, and whether the amount is right.",
      "If it's missing or wrong, send the form called proof of claim, with your pictures and your history.",
      "Keep the confirmation with its number.",
      "Tell them if your email or address changes. Many people miss their payment because of that.",
    ],
    sources: [
      { name: "US Courts", url: "https://www.uscourts.gov/forms-rules/forms/proof-claim-0" },
    ],
  },
  {
    id: "waiting",
    text: "I claimed, and now I'm waiting",
    tone: "good",
    title: "Patience, but don't miss a step",
    answer:
      "It usually takes years, and the money comes in several parts. Before the first one, you have to show who you are.",
    steps: [
      "Sign in to the official page every few months, and look for open tasks.",
      "Most ask for your ID, a tax form and an account where the money should go.",
      "Each of these has a last day. Write it in your calendar.",
      "Keep a list of every payment you get, as you need it for your taxes.",
    ],
  },
  {
    id: "late",
    text: "I missed the last day",
    tone: "stop",
    title: "Ask anyway, and do it now",
    answer: "It's hard, but courts sometimes accept a late claim if there is a good reason.",
    steps: [
      "Write to the official address the same day, and say why you are late.",
      "Look whether your claim was listed without you. Then you may not have needed to do anything.",
      "With a larger amount, ask a lawyer for bankruptcies what it would cost to try.",
      "Ask a tax advisor whether you can count the loss in your tax return.",
    ],
  },
  {
    id: "sell",
    text: "Someone wants to buy my claim",
    tone: "careful",
    title: "That can be real, but is often too cheap",
    answer:
      "Some companies pay at once, and get your share later. People who sold their FTX claims early got a small part of what was paid out in the end.",
    steps: [
      "Look up first how much is expected to come back. It's in the papers of the court.",
      "Get offers from several buyers, and never pay one of them anything.",
      "Read what happens if your claim is cut later. Some contracts make you pay the money back.",
      "Ask a lawyer to read the contract if it's a larger amount.",
    ],
  },
  {
    id: "contact",
    text: "Someone says they can get my money back faster",
    tone: "stop",
    title: "That is a scam",
    answer:
      "Lists of customers were stolen after several bankruptcies. Scammers know your name, and how much you lost.",
    steps: [
      "Never pay a fee or a tax in advance to get your money.",
      "Never connect a wallet to get a payment. FTX, for one, says that it will never ask for that.",
      "Never type your recovery phrase anywhere.",
      "Don't use the link in the message. Go to the official page the way you always do.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
];

/** What customers got back of what their coins were worth on the day it failed. Names aren't translated. */
export const CAME_BACK = [
  { name: "FTX", failed: "2022-11-11", text: "105% for most customers, by July 2026" },
  { name: "Celsius", failed: "2022-07-13", text: "About 72% for most customers, by early 2026" },
  {
    name: "Mt. Gox",
    failed: "2014-02-28",
    text: "A part of the coins themselves, over ten years later. Some people are still waiting.",
  },
];

export const BANKRUPT_SHARE = [
  "Your claim is usually in money, by the price on the day it failed. If the coins go up later, you get nothing of that.",
  "So 105% can still be less than the coins would be worth today.",
  "It matters where your coins were. Those in an account that paid interest usually belonged to the company.",
  "Coins in a wallet of your own aren't part of it at all.",
];
