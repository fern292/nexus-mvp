import type { Case } from "@/lib/cases";
import { CHECK_WEBSITE } from "@/lib/check-website";

export const BUY_WITH_CRYPTO = "/market/buy-with-crypto";
/** The last day someone looked up the rules on the page. */
export const BUY_CHECKED = "2026-12-31";

/** How much to sell so that the price is left after the tax, for coins that are up by so much. */
export function sellFor({ need, gain, rate }: { need: number; gain: number; rate: number }) {
  const share = gain / (100 + gain);
  const sell = need / (1 - share * (rate / 100));
  return { sell, tax: sell - need };
}

/** A loss is asked for as a gain of 0, as no tax is due then. */
export const isGain = (percent: number) => percent >= 0 && percent <= 1_000_000;

export const BUY_CASES: Case[] = [
  {
    id: "mortgage",
    text: "A house, with a loan from the bank",
    tone: "careful",
    title: "Sell early, and keep every paper",
    answer:
      "In the US, most loans accept money from crypto for the down payment, but only once it's in dollars and you can show that the coins were yours.",
    steps: [
      "Ask the lender first what it wants to see, before you sell anything.",
      "Move the dollars to your bank account well before the closing. A large sum that just came in raises questions.",
      "Keep the records from the purchase of the coins up to the money in your bank account.",
      "The first deposit with the offer, called earnest money, has to come from normal money.",
      "Pay in crypto for your work? Most lenders don't count that as income.",
    ],
    sources: [
      {
        name: "Fannie Mae",
        url: "https://selling-guide.fanniemae.com/sel/b3-4.1-04/virtual-currency",
      },
    ],
  },
  {
    id: "house",
    text: "A house, without a loan",
    tone: "careful",
    title: "The seller almost always wants normal money",
    answer:
      "Usually you sell the coins first. Some payment services do both in one step, but for taxes it's the same.",
    steps: [
      "Ask the title company, notary or lawyer early whether the money may come from crypto, and what they need.",
      "Have proof ready of where the coins came from. They have to ask because of money laundering.",
      "Sell enough at once, or the price may fall between the contract and the payment.",
      "Call the office at a number you know before you send money. Scammers send fake bank details by email.",
      "Never send coins to the seller directly without a neutral party in between.",
    ],
  },
  {
    id: "dealer",
    text: "A car from a dealer",
    tone: "good",
    title: "Possible at some dealers, and easy with dollars everywhere",
    answer:
      "Dealers who take crypto nearly always use a payment service, which changes it into money at once.",
    steps: [
      "Ask for the price in normal money, and how many coins that is, with all fees.",
      "Compare it with selling the coins yourself and paying by bank transfer.",
      "Bring your ID. They may ask where the coins come from.",
      "Get a receipt that says the day, the coin, the number and the worth in money.",
      "Ask what you get back if you return the car: coins or money.",
    ],
  },
  {
    id: "private",
    text: "A car or something else from a private person",
    tone: "stop",
    title: "Be very careful with coins here",
    answer: "A payment in crypto can't be undone, so scammers love to ask for it.",
    steps: [
      "Never pay before you have seen the car and its papers, not even a small part.",
      "Does the seller only want crypto, and can't show you the car? That is a scam.",
      "An escrow service that the seller picks is often fake. Pick one yourself.",
      "It's safer to sell the coins and pay at the bank, with both of you there.",
    ],
    link: { href: CHECK_WEBSITE, label: "Is this website real?" },
  },
  {
    id: "borrow",
    text: "I want to keep my coins and borrow against them",
    tone: "careful",
    title: "No sale and no tax, but a real danger",
    answer:
      "If the price falls too far, the lender sells your coins. Then you have the tax after all, and the loan for the rest.",
    steps: [
      "Work out how far the price can fall until that happens.",
      "Only borrow as much as would survive a fall by half.",
      "Ask where your coins are kept, and whether the lender may lend them on.",
      "Compare the interest with a normal loan.",
    ],
    link: { href: "/market/loan", label: "Crypto loan calculator" },
  },
];

export const BUY_TAXES = [
  "Paying with coins counts as selling them in most countries, also if you never see any money.",
  "Put the tax into a separate account right away. It's often due months later.",
  "In the US, coins you had for more than a year are taxed less. Waiting a few weeks can save a lot.",
  "Sell those coins first that went up the least, if your country lets you choose.",
  "For a large amount, one hour with a tax advisor costs less than a mistake.",
];
