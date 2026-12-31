import type { Case } from "@/lib/cases";
import { SCAMMED } from "@/lib/scammed";
import { TRANSACTION } from "@/lib/transaction";

export const ACCOUNT_LOCKED = "/market/account-locked";

export const LOCKED_CASES: Case[] = [
  {
    id: "papers",
    text: "It asks me for documents or answers",
    tone: "good",
    title: "The usual reason, and it can be solved",
    answer:
      "Exchanges must know who their customers are and where larger amounts come from. The law asks for it.",
    steps: [
      "Open the app or type the address yourself, and answer there. Never go through a link in an email, as it may be fake.",
      "Send a clear picture of a valid ID, with all four corners. The name and address must match your account.",
      "Do they ask where the money comes from? A bank statement, a payslip or the receipt of a sale is usually enough.",
      "Answer truthfully, and write down the day and the number of your case.",
    ],
  },
  {
    id: "login",
    text: "I can't sign in any more",
    tone: "careful",
    title: "It may be protecting you",
    answer:
      "A new phone, a new password or a login from another place often locks an account for a while.",
    steps: [
      "Did you do that yourself? If not, change the password of your email first, as someone else may be in it.",
      "Use “Forgot password” or “Unlock account” on the exchange's own website, and follow each step.",
      "Then wait as long as it says. A second try often starts the wait again.",
      "Never look for a support number with a search engine. Those are often scammers.",
    ],
  },
  {
    id: "held",
    text: "I can sign in, but can't send or take anything out",
    tone: "careful",
    title: "Something is being checked",
    answer:
      "After a new password, a new device or a fresh payment from your bank, many exchanges hold money for some days.",
    steps: [
      "Look for a message in the app that says why, and until when.",
      "Did the money just come from your bank? Until it has really arrived, it often can't go out again.",
      "Try whether you can still sell and send the money to your own bank account. Some exchanges allow that.",
      "Did a payment come in from an address you don't know well? Say what it was for, and send the link to it.",
    ],
    link: { href: TRANSACTION, label: "What is this transaction?" },
  },
  {
    id: "silent",
    text: "I sent everything, but nothing happens",
    tone: "careful",
    title: "Now make it a formal complaint",
    answer:
      "A complaint goes to other people than a question to the support, and they usually have to answer in time.",
    steps: [
      "Take pictures of your balance, your last payments and every message, with the date.",
      "Look for “Complaints” on the exchange's website or in its terms, and write there. Put the word complaint in the first line.",
      "Ask three things: what is the reason, what do you still need from me, and by when will it be solved?",
      "No good answer? Then go to the authority. You find it below.",
    ],
  },
  {
    id: "closed",
    text: "It is closing my account for good",
    tone: "careful",
    title: "It may do so, but the money is still yours",
    answer:
      "Exchanges can end a contract and often don't say why. What you own there has to come back to you, unless a court or the law holds it.",
    steps: [
      "Take everything out before the last day it names. After that, it gets much slower.",
      "Send a small amount to your new address first, and then the rest.",
      "Download all your purchases and sales now. You need them for your taxes, and can't get them later.",
      "Can't you take it out? Then write a formal complaint, and go to the authority after that.",
    ],
  },
  {
    id: "pay",
    text: "I have to pay something to unlock it",
    tone: "stop",
    title: "That is a scam",
    answer:
      "No real exchange wants a payment, a tax or a deposit to unlock an account. The exchange itself may be fake.",
    steps: [
      "Don't pay, and don't send your recovery phrase or a code.",
      "Did the message come by email, text or phone? Then open the real app yourself. Your account may be fine.",
      "Did someone you met online show you this exchange? Then your money is most likely gone, and more would be too.",
      "Save everything, and report it.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
];

/** The last day someone looked these up. */
export const COMPLAIN_CHECKED = "2026-12-31";
/** Where to go when the exchange doesn't answer. */
export const COMPLAIN_AT = [
  {
    where: "United States",
    text: "The consumer office CFPB sends your complaint to the company. Most answer within 15 days. The office in your state that oversees banks can help as well.",
    label: "Complain to the CFPB",
    url: "https://www.consumerfinance.gov/complaint/",
  },
  {
    where: "European Union",
    text: "Complaining to a crypto company is free, and it should decide within two months. After that, you can go to the authority of the country it is licensed in.",
    label: "The EU's rules for complaints",
    url: "https://eur-lex.europa.eu/eli/reg_del/2025/294",
  },
  {
    where: "Elsewhere",
    text: "Look in the terms of the exchange for the authority that oversees it. The one in your country that oversees banks can tell you who is responsible.",
  },
];
