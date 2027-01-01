import { ACCOUNTANT } from "@/lib/accountant-page";
import type { Case } from "@/lib/cases";
import { FIXING } from "@/lib/gaps";
import { SCAMMED } from "@/lib/scammed";

export const TAX_LETTER = "/market/tax-letter";
/** The last day someone looked up the letters on the page. */
export const LETTER_CHECKED = "2026-12-31";

const IRS_CP2000 = {
  name: "IRS",
  url: "https://www.irs.gov/individuals/understanding-your-cp2000-series-notice",
};

export const LETTER_CASES: Case[] = [
  {
    id: "fake",
    text: "It has a QR code, or came by email, text or phone",
    tone: "stop",
    title: "It is most likely fake",
    answer:
      "In July 2026, the US tax office warned of fake paper letters that tell people to sign up for a “Digital Asset Compliance Portal”. There is no such thing.",
    steps: [
      "Don't scan the code, don't open the link, and don't call the number in it.",
      "Type the address of your tax office yourself, and ask there whether the letter is real.",
      "No tax office ever needs your recovery phrase or the password of your exchange, or wants to be paid in crypto.",
      "Did you already type something there? Go on with the page below.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
    sources: [
      {
        name: "IRS",
        url: "https://www.irs.gov/compliance/criminal-investigation/fraud-alert-fake-irs-letters-target-cryptocurrency-holders",
      },
    ],
  },
  {
    id: "6174",
    text: "US: Letter 6174 or 6174-A",
    tone: "good",
    title: "You don't have to answer, but do check",
    answer:
      "The tax office knows that you had crypto, and reminds you of the rules. It isn't an audit. The number of the letter is in its bottom corner.",
    steps: [
      "Compare your tax returns of the past years with your sales, swaps and rewards.",
      "Was everything in them? Keep the letter with your records, and you are done.",
      "Is something missing? Correct those returns now. That usually costs less than waiting until they find it.",
      "Write the number of the letter at the top of the first page of each corrected return.",
    ],
    link: { href: FIXING, label: "What needs fixing?" },
    sources: [{ name: "IRS", url: "https://www.irs.gov/pub/notices/letter_6174-a.pdf" }],
  },
  {
    id: "6173",
    text: "US: Letter 6173",
    tone: "careful",
    title: "You have to answer by the date in it",
    answer:
      "The tax office thinks that something is missing. If you don't answer, it may audit you, even if you did everything right.",
    steps: [
      "Find the date after “respond by”, and write it in your calendar.",
      "Is something missing in your returns? Send corrected ones, with “Letter 6173” at the top.",
      "Was everything right? Then send a signed statement that explains it. You sign that it's true, so don't write it from memory.",
      "Do you need more time? Ask for 30 more days in writing, before the date is over.",
      "Get help from a tax advisor before you sign, above all if something was missing.",
    ],
    link: { href: ACCOUNTANT, label: "A folder for your accountant" },
    sources: [{ name: "IRS", url: "https://www.irs.gov/pub/notices/letter_6173.pdf" }],
  },
  {
    id: "cp2000",
    text: "US: Notice CP2000",
    tone: "careful",
    title: "It is a proposal, not a bill",
    answer:
      "What your exchange reported doesn't match your tax return. Often the exchange didn't say what you paid, and then the whole sale looks like a gain.",
    steps: [
      "Look for the date by which you have to answer. It is usually 30 days away.",
      "Look up what you paid for each coin on the list, and when.",
      "Is their amount too high? Say that you disagree, and send a list of your purchases and sales along.",
      "Is it right? Sign and send it back. You can pay in parts if you ask for it.",
      "Don't let the date pass. After it, the proposal becomes a real bill.",
    ],
    link: { href: FIXING, label: "What needs fixing?" },
    sources: [IRS_CP2000],
  },
  {
    id: "bill",
    text: "A bill, a last warning or an audit",
    tone: "stop",
    title: "Get help this week",
    answer:
      "Now there are dates that can't be moved, and rights you lose once they are over. This isn't the time to do it alone.",
    steps: [
      "Look for the date, and for what you can still do until then.",
      "Call a tax advisor or tax lawyer who knows crypto, and send them the letter at once.",
      "Can't you afford one? In the US, Low Income Taxpayer Clinics help for little or nothing.",
      "Don't ignore it. Interest grows, and later they can take money from your account.",
      "Say nothing that isn't true, and don't delete any records.",
    ],
    link: { href: ACCOUNTANT, label: "A folder for your accountant" },
  },
  {
    id: "uk",
    text: "UK: a letter from HMRC about crypto",
    tone: "careful",
    title: "It asks you to check, and doesn't mean that you owe something",
    answer:
      "HMRC sends such letters to people who may have left something out. From 2027, it also gets data directly from exchanges.",
    steps: [
      "Look at your sales, swaps, payments and gifts of the years in the letter.",
      "Were your gains below the limit, and nothing is missing? Keep the letter and your numbers.",
      "Is something missing? Report it yourself through the disclosure service for crypto. Penalties are usually lower if you come first.",
      "Is there a date in the letter? Then answer before it, even if you owe nothing.",
    ],
    link: { href: ACCOUNTANT, label: "A folder for your accountant" },
    sources: [
      {
        name: "HMRC",
        url: "https://www.gov.uk/guidance/check-if-you-need-to-pay-tax-when-you-sell-cryptoassets",
      },
    ],
  },
  {
    id: "other",
    text: "A letter in another country",
    tone: "careful",
    title: "Three things count everywhere",
    answer:
      "Is it real, does it want an answer, and until when? More and more countries get the data of exchanges, so such letters are normal by now.",
    steps: [
      "Look up the number of your tax office yourself, and ask whether the letter is real.",
      "Write down the date by which you have to answer, and which years it's about.",
      "Check those years. If something is missing, ask a tax advisor how to correct it yourself before they do.",
      "Answer in writing, and keep a copy and the proof that you sent it.",
    ],
    link: { href: ACCOUNTANT, label: "A folder for your accountant" },
  },
];

export const LETTER_PAPERS = [
  "The whole letter, with its envelope",
  "Your tax returns of the years it's about",
  "The full history from every exchange you used, also from those you left long ago",
  "The addresses of your own wallets, so that moving coins between them doesn't look like a sale",
  "What you paid for each coin, and when",
  "Forms your exchange sent you, such as the 1099-DA in the US",
];

export const LETTER_HELP = [
  "You didn't report crypto for several years, or left it out on purpose. Talk to a tax lawyer first, and not to the tax office.",
  "The amount is more than you could pay.",
  "The letter speaks of an audit, a court or a penalty.",
  "You can't find out any more what you paid for your coins.",
];
