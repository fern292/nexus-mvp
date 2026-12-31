import type { Case } from "@/lib/cases";
import { BACKUP_TEST } from "@/lib/backup-test";
import { WHICH_WALLET } from "@/lib/which-wallet";

export const INHERITED = "/market/inherited";

export const INHERITED_CASES: Case[] = [
  {
    id: "unknown",
    text: "I don't know whether there is any",
    tone: "good",
    title: "Look for traces first",
    answer: "Crypto leaves traces on paper, in the mail and at the bank. Take your time.",
    steps: [
      "Look through papers and safes for a list of 12, 20 or 24 English words. Don't throw away any note with such words.",
      "Look for small devices that resemble a USB stick, with names such as Ledger or Trezor.",
      "Look at bank statements for payments to an exchange, such as Coinbase, Kraken or Binance.",
      "Look at old tax returns and emails, if you are allowed to open them.",
      "Keep the phones and computers, and don't erase or sell any of them yet.",
    ],
  },
  {
    id: "exchange",
    text: "It is at an exchange",
    tone: "good",
    title: "The exchange can hand it over",
    answer: "Most have a special form for this. It takes weeks, but the coins don't disappear.",
    steps: [
      "Tell the exchange about the death, through the form on its own website. It then locks the account.",
      "Have the death certificate ready, the paper that says you may act for the estate, and your own ID.",
      "Don't sign in with their password. In many countries that isn't allowed, and it can delay everything.",
      "Usually you need an account of your own there to receive the coins.",
    ],
    sources: [
      {
        name: "Coinbase",
        url: "https://help.coinbase.com/en/coinbase/managing-my-account/other/how-do-i-gain-access-to-a-deceased-family-members-coinbase-account",
      },
      { name: "Kraken", url: "https://support.kraken.com/articles/deceased-client-account-claims" },
    ],
  },
  {
    id: "phrase",
    text: "I found a list of 12, 20 or 24 words",
    tone: "stop",
    title: "Those words are the money",
    answer: "Whoever reads them can take everything. Treat the paper like cash.",
    steps: [
      "Show it to nobody, take no picture of it, and type it into no website.",
      "Find out which wallet it was for. The papers or apps around it usually tell.",
      "Settle first who the heirs are, and look at it together or with a notary or lawyer.",
      "Then open it with the wallet it belongs to, or on a new hardware wallet, and move everything to a wallet with a new phrase.",
    ],
    link: { href: WHICH_WALLET, label: "Which wallet suits me?" },
  },
  {
    id: "device",
    text: "I found a hardware wallet, but don't know the PIN",
    tone: "careful",
    title: "Don't guess the PIN",
    answer:
      "The device erases itself after some wrong tries. A Ledger does so after three. The coins aren't gone then, but you need the words.",
    steps: [
      "Look for the list of 12, 20 or 24 words. With it, you don't need this device or its PIN.",
      "Look for the PIN among the other notes. Try it only if you are fairly sure.",
      "Keep the device, even if it seems useless now.",
      "Without the words and the PIN, nobody can get in. That includes the maker, and anyone who asks for money to try.",
    ],
    link: { href: BACKUP_TEST, label: "Would my backup work?" },
  },
  {
    id: "phone",
    text: "There is a wallet on their phone or computer",
    tone: "careful",
    title: "Keep it charged, and change nothing",
    answer: "The wallet on it may be the only key. An update or a reset could erase it.",
    steps: [
      "Don't erase it, don't sign out, and don't cancel the phone number or email yet. Codes may still be sent there.",
      "If you can open it and are allowed to, look in the wallet's settings for the recovery phrase, and write it down on paper.",
      "Can't you unlock it? Apple and Google have their own process for families. Neither gives you the code of the phone.",
      "Move the coins only once it is clear who the heirs are.",
    ],
  },
];

/** What a tax adviser needs, and what to ask. */
export const INHERITED_TAXES: string[] = [
  "Write down each coin, how many there were, and the price on the day of death. In the US, that price usually counts as what you paid.",
  "In other countries, what the person who died once paid can count instead. Ask before you sell anything.",
  "Ask whether there is inheritance tax, who pays it, and before which day. It is due in money, and the price of the coins can fall before then.",
  "Keep every paper of the exchange, and the link to each transaction with which you moved coins.",
];

export const IRS_INHERITED =
  "https://www.irs.gov/faqs/interest-dividends-other-types-of-income/gifts-inheritances/gifts-inheritances";

export const INHERITED_CHECKED = "2026-12-31";

export const INHERITED_WARNING =
  "Scammers read death notices. Be careful with anyone who writes to you about coins you didn't know of, or asks for a fee to release them.";
