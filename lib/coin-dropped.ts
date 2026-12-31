import { MOVE_OFF } from "@/lib/move-off-exchange";
import { SCAMMED } from "@/lib/scammed";
import { WHICH_WALLET } from "@/lib/which-wallet";

export const COIN_DROPPED = "/market/coin-dropped";

export interface DroppedCase {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  hurry: "time" | "soon" | "now";
  answer: string;
  steps: string[];
  link?: { href: string; label: string };
}

export const HURRY: Record<DroppedCase["hurry"], string> = {
  time: "You have time, but not forever",
  soon: "Do it this week",
  now: "Do it today",
};

export const DROPPED_CASES: DroppedCase[] = [
  {
    id: "announced",
    text: "It was announced, but I can still trade it",
    hurry: "time",
    answer:
      "Your coins are still yours. There are usually two dates: the last day to trade, and a later one to take them out.",
    steps: [
      "Find both dates in the exchange's own app or website, and write them down.",
      "Decide whether you want to keep the coin. The price often falls after such news, and may not come back.",
      "To sell, do it before the last day to trade. To keep it, move it to a wallet of your own or another exchange that has it.",
      "Send a small part first, on a network that both sides take.",
    ],
    link: { href: MOVE_OFF, label: "Move my coins off an exchange" },
  },
  {
    id: "stopped",
    text: "I can't trade it any more, but I can still take it out",
    hurry: "soon",
    answer: "Take it out before the second date. After that, it can get difficult or impossible.",
    steps: [
      "Get a wallet that knows this coin and its network. Not every wallet does.",
      "Look up which other exchange still trades it, if you want to sell.",
      "Send a small part first, wait until it is there, and then send the rest.",
      "Download your list of trades, as you need it for your taxes later.",
    ],
    link: { href: WHICH_WALLET, label: "Which wallet suits me?" },
  },
  {
    id: "late",
    text: "The last day has already passed",
    hurry: "now",
    answer: "It isn't always too late. What happens now is in the rules of the exchange.",
    steps: [
      "Look in your account first. Some exchanges sell what is left, and put the money there.",
      "Write to the support in the app. Some still send coins out by hand for a while, sometimes for a fee.",
      "Keep the announcement and their answers. If they don't answer, complain to the authority that oversees them.",
      "Don't pay anyone who offers to get your coins back.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "leaving",
    text: "The whole exchange is closing or leaving my country",
    hurry: "soon",
    answer: "Move everything out, and not only the coins they name first.",
    steps: [
      "Check that it is true, in the app and on their website. Scammers send such messages too.",
      "Download all your trades and statements now. Once the account is closed, they may be gone.",
      "Take back what is staked or lent out first, as that can take weeks.",
      "Move the coins to your own wallet or another exchange, and the money to your bank.",
    ],
    link: { href: MOVE_OFF, label: "Move my coins off an exchange" },
  },
  {
    id: "stuck",
    text: "Nobody can take anything out any more",
    hurry: "now",
    answer:
      "That is a bad sign. The exchange may be out of money, and you may have to ask a court for your share.",
    steps: [
      "Don't send any more money or coins there, whatever they promise.",
      "Take pictures of what you have there, and download everything you can.",
      "Look for the official news from the court or the authority in charge, and tell them what you are owed before the last day.",
      "Beware of messages about getting your money back sooner. After every such case, scammers write to everyone.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
];

/** Someone made up the message, to get people to send their coins. */
export const DROPPED_WARNING =
  "An exchange never tells you to send your coins to a “safe” address it gives you. A message that does is from a scammer, also when it comes with the right name and logo.";
