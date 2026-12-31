import { BACKUP_TEST } from "@/lib/backup-test";
import type { Case } from "@/lib/cases";
import { SCAMMED } from "@/lib/scammed";
import { WHICH_WALLET } from "@/lib/which-wallet";

export const LOST_DEVICE = "/market/lost-device";

export const LOST_CASES: Case[] = [
  {
    id: "exchange",
    text: "My phone, with the app of an exchange on it",
    tone: "careful",
    title: "Your coins are at the exchange, not on the phone",
    answer: "Whoever has the phone could still open the app, so lock the account first.",
    steps: [
      "Lock the phone from another device: Find My for an iPhone, Find Hub for an Android phone.",
      "Sign in to the exchange on another device and sign out everywhere, or ask its support to lock the account.",
      "Ask your phone company to block the SIM card, so that nobody receives your codes.",
      "Change the password of your email, and then of the exchange. Set up two-step login on the new phone.",
    ],
  },
  {
    id: "wallet",
    text: "My phone, with a wallet app on it, and I have the recovery phrase",
    tone: "careful",
    title: "You can get everything back",
    answer:
      "The coins aren't on the phone. Your phrase opens the wallet on any device, so be faster than whoever has the phone.",
    steps: [
      "Lock the phone from another device: Find My for an iPhone, Find Hub for an Android phone.",
      "Install the same wallet app on another phone, from the official app store, and open the wallet with your phrase.",
      "Make a second wallet with a new phrase, write that down on paper, and send everything there. The most valuable coins go first.",
      "Don't use the old wallet any more, even if the phone turns up.",
    ],
    link: { href: WHICH_WALLET, label: "Which wallet suits me?" },
  },
  {
    id: "no-phrase",
    text: "My phone, with a wallet app on it, but I have no recovery phrase",
    tone: "stop",
    title: "The phone may be your only key",
    answer: "Nobody can reset a wallet, not even its makers. But there may be another copy.",
    steps: [
      "Lock the phone, but don't erase it. If it turns up, the coins can still be saved.",
      "Look on your other devices. The same wallet may be open in a browser, on a tablet or on an old phone.",
      "Some wallets keep a copy in iCloud or Google Drive, or open with your email. Read that on the website of the wallet itself.",
      "Is it open somewhere? Then write down the phrase, make a new wallet, and move everything today.",
      "Don't pay anyone who says they can get in. Those are scammers.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "hardware",
    text: "My hardware wallet, such as a Ledger or Trezor",
    tone: "good",
    title: "Your coins are safe for now",
    answer: "The device is locked with a PIN. You need your recovery phrase, and a new device.",
    steps: [
      "Check that you still have the recovery phrase, and that nobody else could have seen it.",
      "Buy a new device from the maker itself, and never a used one. Open the old wallet on it with your phrase.",
      "Was the PIN easy to guess, or written down near the device? Then move everything to a wallet with a new phrase right away.",
      "Never type the phrase into a phone, a computer or a website. Only the device itself asks for it.",
    ],
    link: { href: BACKUP_TEST, label: "Would my backup work?" },
    sources: [
      { name: "Ledger", url: "https://support.ledger.com/article/9729302536989-zd" },
      {
        name: "Trezor",
        url: "https://trezor.io/blog/security/what-to-do-if-your-trezor-or-wallet-backup-goes-missing",
      },
    ],
  },
  {
    id: "phrase",
    text: "The paper with my recovery phrase, but I still have the wallet",
    tone: "stop",
    title: "Move your coins today",
    answer:
      "Whoever finds that paper can take everything, without your phone, your PIN or your password.",
    steps: [
      "Make a new wallet with a new phrase, and write it down on paper.",
      "Send a small part there first, and then everything else.",
      "Take back coins that are staked or lent out as well, and send them on as soon as they are free.",
      "Don't use the old wallet any more. A new password or PIN doesn't change its phrase.",
    ],
    link: { href: BACKUP_TEST, label: "Would my backup work?" },
  },
  {
    id: "number",
    text: "My phone suddenly has no signal, or my number stopped working",
    tone: "stop",
    title: "Someone may have taken over your number",
    answer:
      "Scammers ask phone companies to move a number to their own SIM card. Then they receive your codes.",
    steps: [
      "Call your phone company from another phone now. Ask whether your number was moved, and have it put back.",
      "Change the password of your email over Wi-Fi, and sign out everywhere.",
      "Ask your exchange and your bank to lock your accounts.",
      "Later, use an app for your codes instead of text messages, and ask the phone company for a lock on your number.",
    ],
  },
];

export const LOST_WARNING =
  "Right after a loss, scammers offer help in messages and search results. Nobody who really helps you needs your recovery phrase.";
