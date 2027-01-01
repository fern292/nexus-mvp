import type { Case } from "@/lib/cases";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { SCAMMED } from "@/lib/scammed";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";

export const REAL_MESSAGE = "/market/real-message";
/** The last day someone read what the exchanges say about it. */
export const MESSAGE_CHECKED = "2026-12-31";

const COINBASE = {
  name: "Coinbase",
  url: "https://help.coinbase.com/coinbase/privacy-and-security/avoiding-phishing-and-scams/what-is-phishing",
};
const KRAKEN = {
  name: "Kraken",
  url: "https://support.kraken.com/articles/is-this-email-from-kraken",
};

export const MESSAGE_CASES: Case[] = [
  {
    id: "email",
    text: "An email with a link or a button",
    tone: "careful",
    title: "Don't click, and look in the app instead",
    answer:
      "The name and even the address of the sender can be faked. If something is really wrong with your account, the app says so too.",
    steps: [
      "Close the email. Open the app, or type the address of your exchange yourself.",
      "Is there no message about it? Then the email was most likely fake.",
      "Look at the address behind the sender's name. One wrong letter is enough to know that it's fake. A right one proves nothing.",
      "Forward it to your exchange, whose website says where to, and then delete it.",
    ],
    link: { href: CHECK_WEBSITE, label: "Is this website real?" },
    sources: [KRAKEN, COINBASE],
  },
  {
    id: "text",
    text: "A text message on my phone",
    tone: "careful",
    title: "Treat it as fake",
    answer:
      "A fake text can appear right below the real ones from your exchange, as phones sort them by the sender's name.",
    steps: [
      "Don't tap the link, and don't call the number in it.",
      "Did you get a code you didn't ask for? Someone may know your password. Open the app and change it.",
      "Never pass on a code, not even to someone who says they need it to stop a theft.",
      "Delete the text, and report it as junk.",
    ],
    link: { href: SECURE_ACCOUNTS, label: "Secure my accounts" },
    sources: [COINBASE],
  },
  {
    id: "call",
    text: "Someone is calling me",
    tone: "stop",
    title: "Hang up now",
    answer:
      "The number on your screen can be faked. That they know your name, your address or your balance proves nothing, as such data has been stolen from exchanges before.",
    steps: [
      "Hang up, even if they say that your money is being stolen right now. Rushing you is part of the trick.",
      "Open the app yourself, and look whether anything has happened.",
      "If you want to talk to someone, start the call or chat from inside the app.",
      "Never install a program for them, and never share your screen.",
    ],
    sources: [COINBASE],
  },
  {
    id: "move",
    text: "I should move my coins to a safe wallet",
    tone: "stop",
    title: "That is always a scam",
    answer:
      "No exchange asks you to bring your coins to safety. The new wallet belongs to the scammer, even if you made it yourself with a recovery phrase they gave you.",
    steps: [
      "Don't send anything, and stop answering.",
      "Never use a recovery phrase that someone else gave you.",
      "Did you already send coins? Go on with the page below right away.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
    sources: [COINBASE, KRAKEN],
  },
  {
    id: "chat",
    text: "Someone from support wrote to me in a chat or on social media",
    tone: "stop",
    title: "Real support doesn't write to you first",
    answer:
      "Scammers watch for people who ask a question in public, and then answer as if they were the support.",
    steps: [
      "Block the account, even if it has the right name and picture.",
      "Ask for help only inside the app or on the exchange's own website.",
      "Don't look for a support number with a search engine. Fake ones pay to be on top.",
    ],
    sources: [COINBASE],
  },
  {
    id: "clicked",
    text: "I already clicked, but didn't type anything",
    tone: "careful",
    title: "Probably nothing happened yet",
    answer: "Opening a page is rarely enough to steal something. What you do next matters.",
    steps: [
      "Close the page. Did it download something? Delete that without opening it.",
      "Update your phone or computer and its browser.",
      "Look in your exchange's app for sign-ins and devices you don't know.",
      "Did you connect a wallet or approve something there? Go on with the page below.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "typed",
    text: "I already typed my password, a code or my recovery phrase",
    tone: "stop",
    title: "Act now, minutes count",
    answer: "Whoever has them can get in at once. You may still be faster.",
    steps: [
      "Was it a recovery phrase? Make a new wallet and send everything there, the most valuable coins first.",
      "Was it a password? Change it in the exchange's own app, and then the one of your email.",
      "Sign out all other devices, and lock the account if the app offers it.",
      "Tell the exchange from inside the app. Ask it to stop all withdrawals.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
    sources: [COINBASE, KRAKEN],
  },
];

export const NEVER_ASKED = [
  "Your password, or a code from a text or an app",
  "Your recovery phrase, not even a part of it",
  "To send coins somewhere, to test or to protect them",
  "To install a program so that they can see or control your device",
  "To keep the call secret from your family or your bank",
];

export const MESSAGE_HABITS = [
  "Save your exchange's address as a bookmark, and only ever go there that way.",
  "Sign in with a passkey where you can. It doesn't work on a fake website, even if you are fooled.",
  "Some exchanges let you choose a word that stands in each of their real emails. Turn that on.",
  "Use an email address for your exchange that nobody else knows.",
];
