import type { Case } from "@/lib/cases";

export const MOVING = "/market/moving-abroad";
/** The last day someone looked up the rules below. */
export const MOVING_CHECKED = "2026-12-31";

export const MOVING_CASES: Case[] = [
  {
    id: "us",
    text: "The United States",
    tone: "careful",
    title: "The US still taxes you, wherever you live",
    answer:
      "Citizens and people with a green card pay US tax on their gains all over the world, even after they moved.",
    steps: [
      "Keep filing a US tax return each year, and report your sales in it.",
      "Ask how tax you pay in the new country counts in the US, so that you don't pay twice.",
      "Do you want to give up your passport or green card? Get advice first. It can count as if you had sold everything.",
      "An exchange in your new country may count as a foreign account that you have to report.",
    ],
    sources: [
      {
        name: "IRS",
        url: "https://www.irs.gov/individuals/international-taxpayers/us-citizens-and-resident-aliens-abroad",
      },
    ],
  },
  {
    id: "canada",
    text: "Canada",
    tone: "stop",
    title: "Leaving counts as if you had sold",
    answer:
      "Canada treats your coins as sold at their price on the day you leave, even if you keep them. A gain is taxed.",
    steps: [
      "Write down what each coin was worth on the day you left, and what you paid for it.",
      "Work out the tax before you go, as you need money for it, and not coins.",
      "You can ask to pay later, when you really sell. That has to be done by April 30 of the next year.",
      "Did you own more than $25,000 in Canadian dollars in all? Then you also have to hand in a list of it.",
    ],
    sources: [
      {
        name: "CRA",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/international-non-residents/individuals-leaving-entering-canada-non-residents/dispositions-property.html",
      },
    ],
  },
  {
    id: "australia",
    text: "Australia",
    tone: "stop",
    title: "Leaving counts as if you had sold, unless you choose otherwise",
    answer:
      "Australia works out your gain at the price of the day on which you stop living there for tax. You can also choose to leave that out.",
    steps: [
      "Write down what each coin was worth on that day, and what you paid for it.",
      "If you leave the gain out, Australia taxes the whole gain when you sell later, also what came after you left.",
      "Compare both with a tax adviser before you hand in your tax return for that year.",
      "Being away for a while isn't the same as leaving. Find out first whether you still count as living there.",
    ],
    sources: [
      {
        name: "ATO",
        url: "https://www.ato.gov.au/individuals-and-families/investments-and-assets/crypto-asset-investments/transactions-acquiring-and-disposing-of-crypto-assets/crypto-asset-transactions-and-tax-residency",
      },
    ],
  },
  {
    id: "portugal",
    text: "Portugal",
    tone: "careful",
    title: "It depends on how long you had the coins",
    answer:
      "Leaving counts as a sale at the price of that day. Coins you had for 365 days or more are left out.",
    steps: [
      "Find out for each purchase on which day it was. That decides everything here.",
      "If some coins are almost a year old, a later moving day can save tax.",
      "Keep the proof of those days, as you may be asked for it years later.",
    ],
    sources: [
      {
        name: "Autoridade Tributária",
        url: "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cirs_rep/Pages/irs10.aspx",
      },
    ],
  },
  {
    id: "uk",
    text: "The United Kingdom",
    tone: "careful",
    title: "Leaving isn't taxed, but coming back soon can be",
    answer:
      "Did you live there for at least 4 of the last 7 tax years, and do you come back within 5 years? Then gains from in between can be taxed.",
    steps: [
      "Find out from which day you no longer count as living there for tax. It isn't always the day you fly.",
      "Do you want to sell while you are away? Think first about whether you may come back.",
      "Tell the tax office that you leave, and keep the proof of your moving day.",
    ],
    sources: [
      {
        name: "GOV.UK",
        url: "https://www.gov.uk/government/publications/temporary-non-residents-and-capital-gains-tax-hs278-self-assessment-helpsheet",
      },
    ],
  },
  {
    id: "other",
    text: "Another country",
    tone: "careful",
    title: "Ask one question before you go",
    answer:
      "Is there a tax on leaving, and does it count for coins? Germany, France and Spain, for example, have one for shares in companies, but not for coins you hold yourself.",
    steps: [
      "Ask a tax adviser or the tax office, and get the answer in writing. Such rules change often.",
      "Ask the same in the new country: does it count from the price you once paid, or from the day you arrive?",
      "Is the tax lower where you live now? Then it can be better to sell before you move, and the other way around.",
      "Find out from which day you count as living in the new country. That day decides who may tax you.",
    ],
  },
];

/** For everyone who moves. */
export const BEFORE_MOVING = [
  "Download all purchases and sales from every exchange. After you close an account, you often can't.",
  "Ask each exchange whether it works in the new country. Some close your account, or stop offering some coins.",
  "Take open orders back and empty the cash in your account before you change your country. Some exchanges want that.",
  "Tell the exchange your new address once you live there. Pretending to be in the old country can get your account locked.",
  "Keep your old phone number until every account has the new one. Otherwise the codes go to a number you no longer have.",
  "Coins in a wallet of your own move with you. Take your recovery phrase in your hand luggage, and don't send it by mail or email.",
  "Write down the price of each coin on the day you leave and on the day you arrive.",
];
