import type { Case } from "@/lib/cases";
import { SCAMMED } from "@/lib/scammed";

export const MET_ONLINE = "/market/met-online";

const FBI = {
  name: "FBI",
  url: "https://www.fbi.gov/how-we-can-help-you/victim-services/national-crimes-and-victim-resources/operation-level-up",
};
const WHAT_NOW = { href: SCAMMED, label: "I was scammed, what now?" };

export const MET_CASES: Case[] = [
  {
    id: "chat",
    text: "We only write to each other, and money hasn't come up",
    tone: "careful",
    title: "It can be real, so take your time",
    answer: "Scammers often write kindly for weeks before they say a word about money.",
    steps: [
      "Look up their pictures with an image search. Stolen ones often show up under other names.",
      "Ask for a video call or a meeting. Again and again there is a reason why it can't be? That is a bad sign.",
      "Tell a friend or someone in your family about them. Others see things that you don't.",
      "Stop as soon as they mention investing, crypto or a loan.",
    ],
  },
  {
    id: "idea",
    text: "They told me how they make money with crypto, or offer to show me",
    tone: "stop",
    title: "This is how the scam begins",
    answer:
      "Someone you never met in person has no reason to make you rich. This is the most costly kind of crypto scam there is.",
    steps: [
      "Don't open their link, and don't install their app. The website looks real, but it belongs to them.",
      "Don't buy a small amount to try it out either. That small win is part of the plan.",
      "Don't explain yourself. Block them, and tell the app or website where you met.",
    ],
    sources: [FBI],
  },
  {
    id: "paid",
    text: "I put money in, and I can see my profit grow",
    tone: "stop",
    title: "That profit is only a number on their website",
    answer:
      "The money went to them the moment you sent it. That you could take a little out at first proves nothing.",
    steps: [
      "Don't put in any more, whatever happens to the number.",
      "Don't tell them that you know. Save the messages, addresses and links to the transactions first, and then block them.",
      "Tell your bank and the exchange you paid from today. What hasn't gone through yet can sometimes be stopped.",
      "Report it to the police. In the US, that is the FBI at ic3.gov.",
    ],
    link: WHAT_NOW,
    sources: [FBI],
  },
  {
    id: "fee",
    text: "I want my money out, but have to pay a tax or a fee first",
    tone: "stop",
    title: "Don't pay it, as nothing will come out",
    answer:
      "After this payment there is always another one. A real exchange takes its fee from what you have there.",
    steps: [
      "Stop paying today, even if they threaten that you lose everything.",
      "Save the messages, addresses and links to the transactions, and then block them.",
      "Tell your bank and your exchange, and report it to the police.",
      "Expect a second scam. People who offer to get your money back, for a fee, often work with the first ones.",
    ],
    link: WHAT_NOW,
    sources: [FBI],
  },
  {
    id: "threat",
    text: "They threaten me, or want to show my pictures to others",
    tone: "stop",
    title: "Don't pay, and don't stay alone with it",
    answer: "Whoever pays is asked for more. The police know this, and you did nothing wrong.",
    steps: [
      "Save what they wrote, and then stop answering.",
      "Report them to the app or website, and ask it to take the pictures down.",
      "Go to the police. They see this every day.",
      "Talk to someone you trust today. If it gets too much, call a crisis line in your country.",
    ],
  },
  {
    id: "family",
    text: "It is happening to someone close to me",
    tone: "careful",
    title: "Be on their side",
    answer:
      "They trust that person, and may be ashamed. Whoever is told that they are stupid stops talking.",
    steps: [
      "Ask questions instead of proving it. Have you met? Could you take all of the money out today?",
      "Look at this page together, or at a report about someone it happened to.",
      "Suggest a test: taking out the whole amount. The excuse that follows often says it all.",
      "Is money going out right now? Call their bank with them. It can often hold a payment back.",
    ],
    sources: [FBI],
  },
];

/** How it usually goes, from the first message on. */
export const MET_PATTERN = [
  "A message that seems meant for someone else, or a match on a dating app.",
  "Many kind messages, soon on WhatsApp or Telegram, but never a real meeting.",
  "They mention, almost by chance, how much they earn with crypto.",
  "They help you with a first small amount, and let you take the profit out.",
  "You put in much more. When you want it back, there is a tax, a fee or a problem.",
];
export const MET_WARNING =
  "In 2025, people reported $7.2 billion lost to crypto investment scams to the FBI. Many of them began with a friendly message. It happens to clever people, too.";
