import type { Case } from "@/lib/cases";
import { MET_ONLINE } from "@/lib/met-online";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { SCAMMED } from "@/lib/scammed";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";

export const FAMILY_SCAM = "/market/family-scam";
/** The last day someone read the pages it refers to. */
export const FAMILY_CHECKED = "2026-12-31";

export const FAMILY_CASES: Case[] = [
  {
    id: "now",
    text: "They are about to pay, or are on the phone with them",
    tone: "stop",
    title: "Win time, even one hour",
    answer: "Scammers live from hurry. Almost everyone sees more clearly after a break.",
    steps: [
      "Ask them to hang up and wait until you are there. Say that a real offer is still there tomorrow.",
      "Call their bank or exchange with them, at the number on the card or in the app.",
      "Did they let someone see their screen? Turn off the internet on that device.",
      "Stay with them, in person or on the phone. The scammer will call again.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "denies",
    text: "They don't believe me",
    tone: "careful",
    title: "Ask questions instead of arguing",
    answer:
      "Scammers warn them that the family won't understand. If you argue, you prove the scammer right.",
    steps: [
      "Ask calmly: how did you meet them? Have you ever met in person? Why does it have to be crypto?",
      "Suggest a test: let them take out a large part of the money. An excuse or a fee for it says everything.",
      "Show them a report about the same trick, and let them compare it themselves.",
      "Let someone else say it too, such as their bank, a friend or the police.",
      "Don't call them stupid, and don't threaten. They should be able to come to you later.",
    ],
    link: { href: SCAM_CHECK, label: "Is this a crypto scam?" },
  },
  {
    id: "love",
    text: "It is about love, or a friend from the internet",
    tone: "careful",
    title: "For them, it isn't about money",
    answer: "They would lose someone they love. That hurts, also when the person never existed.",
    steps: [
      "Take the feelings seriously. Don't laugh about them.",
      "Look up the pictures together with an image search.",
      "Ask them to suggest a video call or a meeting, and to watch what happens.",
      "Agree on one thing: no more money until the two have met in person.",
      "Spend more time together. Many scammers fill a gap.",
    ],
    link: { href: MET_ONLINE, label: "Someone I met online wants me to invest" },
    sources: [
      {
        name: "FTC",
        url: "https://consumer.ftc.gov/consumer-alerts/2024/06/what-do-if-your-online-love-interest-offers-teach-you-how-invest-your-money",
      },
    ],
  },
  {
    id: "paid",
    text: "They already paid, and now they know it",
    tone: "careful",
    title: "First help, then ask",
    answer: "Most feel ashamed and would rather hide it. The first hours matter.",
    steps: [
      "Say that it isn't their fault. These are professionals who do this all day.",
      "Call the bank and the exchange together. Some payments can still be stopped.",
      "Save all messages, addresses and receipts before anyone deletes them.",
      "Report it to the police together.",
      "Warn them: soon someone will offer to get the money back for a fee. That is the next scam.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "keeps",
    text: "They keep paying, and I can't stop it",
    tone: "stop",
    title: "Bring in others",
    answer:
      "You can't simply lock an adult's account. But banks, the police and doctors can do things that you can't.",
    steps: [
      "Tell their bank what you see. It may not tell you anything, but it can look closer and hold a payment.",
      "Report the scam to the police yourself. You don't have to be the victim for that.",
      "In the US, Adult Protective Services help if an older person is being taken advantage of.",
      "Do they forget a lot lately? Talk to their doctor, and ask a lawyer about power of attorney.",
      "Don't lend them money for it, not even for a “last payment”.",
    ],
    sources: [
      {
        name: "FINRA",
        url: "https://www.finra.org/investors/insights/older-investors-financial-exploitation",
      },
    ],
  },
  {
    id: "before",
    text: "Nothing has happened, and I want it to stay that way",
    tone: "good",
    title: "Half an hour now saves a lot",
    answer:
      "Talk about it as equals. Ask what strange messages they got, and tell them about yours.",
    steps: [
      "Agree on a family word. Whoever calls in an emergency has to know it, as voices can be faked.",
      "Agree on a rule: above a certain amount, they call you first, and you call them.",
      "Name a trusted contact at the bank or broker. It may call that person if something looks wrong.",
      "Set up alerts for payments, and a daily limit for transfers.",
    ],
    link: { href: SECURE_ACCOUNTS, label: "Secure my accounts" },
  },
];

export const SAY_IT = {
  better: [
    "“That sounds interesting. Can you show me?”",
    "“I'd like to understand it. What happens if you take the money out?”",
    "“I got such a message too. What would you have done?”",
    "“Whatever happened, we'll solve it together.”",
  ],
  worse: [
    "“How could you fall for that?”",
    "“Give me your phone.”",
    "“I told you so.”",
    "“You are never doing anything with money again.”",
  ],
};
