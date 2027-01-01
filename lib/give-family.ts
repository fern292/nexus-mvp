import type { Case } from "@/lib/cases";

export const GIVE_FAMILY = "/market/give-to-family";
/** The last day someone looked up the rules on the page. */
export const GIVE_CHECKED = "2026-12-31";

export const WAYS_TO_GIVE: Case[] = [
  {
    id: "wallet",
    text: "They already have a wallet or an account at an exchange",
    tone: "good",
    title: "Send the coins there",
    answer: "This is the easiest way, and it only costs the network fee.",
    steps: [
      "Let them send you their address, and ask which coin and which network it is for.",
      "Confirm the first and last characters by phone.",
      "Send a small amount first. Send the rest once they can see it.",
    ],
  },
  {
    id: "new",
    text: "They are new to crypto",
    tone: "good",
    title: "Set it up together, and let them keep the keys",
    answer: "A gift they can't open later is lost. Take half an hour for it.",
    steps: [
      "Install a well-known wallet on their phone together, from the official app store.",
      "Let them write down the recovery phrase themselves, on paper. You shouldn't see it or keep it.",
      "Send a small amount, and let them send a bit of it back to you as practice.",
      "Show them the two rules: never tell anyone the phrase, and never hurry.",
    ],
  },
  {
    id: "simple",
    text: "They don't want to deal with wallets",
    tone: "good",
    title: "Give money, or help them buy a fund",
    answer:
      "With money, they can buy coins at their own exchange or shares of a Bitcoin fund at their bank or broker.",
    steps: [
      "Giving money causes no tax on a gain, unless you have to sell coins for it.",
      "They then have a purchase price of their own, which makes their taxes easy.",
      "Don't give them the login to your own account. Many exchanges lock it for that.",
    ],
  },
  {
    id: "present",
    text: "I want something to hand over",
    tone: "careful",
    title: "A hardware wallet is fine, a paper with a key isn't",
    answer: "Whoever has seen a key can take the coins at any time, also years later.",
    steps: [
      "Buy the device new from its maker, and leave it closed. They should set it up themselves.",
      "Send the coins afterwards, once they have an address.",
      "Don't buy coins with a key already inside from a stranger.",
      "Gift cards of an exchange are fine, but look at the fee and the last day first.",
    ],
  },
];

export const GIVE_COUNTRIES: Case[] = [
  {
    id: "us",
    text: "United States",
    tone: "good",
    title: "Usually no tax for either of you",
    answer:
      "Giving isn't selling. You only have to report it above $20,000 per person in 2027, and $19,000 in 2026. Even then, you almost never pay.",
    steps: [
      "Tell them what you paid and when, as they take over both. They pay tax on the whole gain when they sell.",
      "Write down what the coins were worth on the day you gave them.",
      "Above the limit, send Form 709 with your tax return.",
      "Are the coins worth less than you paid? Sell them yourself and give the money, or your loss is gone for taxes.",
    ],
    sources: [
      {
        name: "IRS",
        url: "https://www.irs.gov/individuals/international-taxpayers/frequently-asked-questions-on-digital-asset-transactions",
      },
    ],
  },
  {
    id: "uk",
    text: "United Kingdom",
    tone: "careful",
    title: "It counts as if you had sold",
    answer:
      "You may have to pay tax on your gain, although you got nothing for it. A gift to your husband, wife or civil partner is free of it.",
    steps: [
      "Your gain is what the coins are worth that day, less what you paid.",
      "Together with your other gains, up to £3,000 a year is free.",
      "Write down the worth in pounds on that day. It's also their purchase price.",
      "With large gifts, inheritance tax can come in if you die within seven years.",
    ],
    sources: [
      {
        name: "HMRC",
        url: "https://www.gov.uk/hmrc-internal-manuals/cryptoassets-manual/crypto22100",
      },
    ],
  },
  {
    id: "ca-au",
    text: "Canada or Australia",
    tone: "careful",
    title: "It counts as if you had sold",
    answer:
      "You pay tax on your gain up to that day, although you got nothing for it. They pay nothing when they get the coins.",
    steps: [
      "Write down what the coins are worth on that day. It's also their purchase price.",
      "In Canada, a gift to your husband, wife or partner usually isn't taxed right away.",
      "In Australia, that only holds after a separation.",
      "Giving money instead avoids this, unless you have to sell coins for it.",
    ],
  },
  {
    id: "de",
    text: "Germany",
    tone: "good",
    title: "Free up to a limit that depends on who it is",
    answer:
      "Within ten years, €500,000 are free for your husband or wife, €400,000 for a child, and €20,000 for a friend.",
    steps: [
      "Giving isn't selling, so you don't pay income tax on your gain.",
      "They take over your purchase day and price. For coins you had for more than a year, they can usually sell without tax.",
      "Gifts have to be reported to the tax office within three months, also below the limit.",
      "Write down in two sentences who gave what to whom, and when.",
    ],
  },
  {
    id: "other",
    text: "Another country",
    tone: "careful",
    title: "Ask two questions before you give",
    answer: "The rules differ a lot, and in some countries both of you can owe something.",
    steps: [
      "Does a gift count as a sale for you? In Spain, for example, you pay tax on your gain.",
      "Do they have to pay tax on gifts? That often depends on how close you are. Friends usually pay the most.",
      "Is there a limit below which nobody has to do anything?",
      "With small gifts it's rarely a problem. With larger ones, ask a tax advisor first.",
    ],
  },
];

export const GIVE_NOTES = [
  "Nobody can undo it. Only give what you won't need again.",
  "Write down the day, the coin, the number of coins, their worth, what you paid and when. Give them a copy.",
  "Record it here as given away, and not as sold. Then your tax report is right.",
  "Moving coins to a wallet that stays yours isn't a gift, also if someone else may look at it.",
  "Did you meet them online, and they ask for coins? Then it isn't a gift but most likely a scam.",
];
