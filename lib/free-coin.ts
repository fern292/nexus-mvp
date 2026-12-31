import { CHECK_WEBSITE } from "@/lib/check-website";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { SCAMMED } from "@/lib/scammed";

export const FREE_COIN = "/market/free-coins";

export interface FreeCase {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  verdict: "maybe" | "careful" | "scam";
  answer: string;
  steps: string[];
  link?: { href: string; label: string };
}

export const VERDICTS: Record<FreeCase["verdict"], string> = {
  maybe: "This can be real",
  careful: "Most likely bait",
  scam: "This is a scam",
};

export const FREE_CASES: FreeCase[] = [
  {
    id: "appeared",
    text: "Coins or pictures I never bought showed up in my wallet",
    verdict: "careful",
    answer:
      "Anyone can send anything to your address. Having them there is harmless. Trying to sell or collect them is what costs people their coins.",
    steps: [
      "Leave them alone, and hide them in your wallet if it can do that.",
      "Never open a website that is named in the coin or in the picture.",
      "Don't trust the value your wallet shows. The makers can make up a price, and stop everyone else from selling.",
    ],
  },
  {
    id: "website",
    text: "A website says I can claim free coins",
    verdict: "careful",
    answer:
      "Real projects do give coins to people who used them early, but there are far more copies of such websites than real ones.",
    steps: [
      "Go to the project's own website by typing its address, and look for the news there. If it isn't there, it isn't real.",
      "Collecting should only cost the usual network fee. Nobody needs a permission to take your coins to give you some.",
      "If you still want to, use a new wallet with nothing else in it.",
    ],
    link: { href: CHECK_WEBSITE, label: "Is this website real?" },
  },
  {
    id: "send",
    text: "I have to send coins first, and get back more",
    verdict: "scam",
    answer:
      "Nobody gives away money like this, also no famous person or company. What you send is gone.",
    steps: [
      "Don't send anything. The comments and payments of others below it are made up as well.",
      "Videos and voices of famous people are easy to fake, and accounts get stolen.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "words",
    text: "I need to type in my recovery phrase to collect it",
    verdict: "scam",
    answer: "Those words are only for opening your own wallet. With them, they take everything.",
    steps: [
      "Close the page. If you already typed them in, move your coins to a new wallet right now.",
    ],
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "message",
    text: "Someone wrote to me that I won or was chosen",
    verdict: "scam",
    answer:
      "You can't win something you never took part in. Real projects don't write to people first.",
    steps: [
      "Don't answer, and don't click on the link. Block the sender.",
      "A person who offers to help you collect it belongs to the scam.",
    ],
  },
  {
    id: "exchange",
    text: "My exchange gives me some for signing up or learning",
    verdict: "maybe",
    answer: "Well-known exchanges do this. It is advertising, and usually worth a few dollars.",
    steps: [
      "Look it up in the exchange's own app, and not through a link in a message.",
      "Read what you have to do for it, such as trading a lot or leaving money there for months.",
      "In many countries, such coins count as income for your taxes.",
    ],
  },
  {
    id: "used",
    text: "A project I used a lot gives coins to its users",
    verdict: "maybe",
    answer:
      "This is called an airdrop, and some were worth a lot. Scammers know the date as well as you do.",
    steps: [
      "Only use the link on the project's own website. Copies appear within hours, also as ads in search results.",
      "Read what your wallet asks before you confirm. To collect, you never have to allow anyone to take your coins.",
      "Afterwards, look at which apps can still move your coins.",
      "In many countries, such coins count as income for your taxes.",
    ],
    link: { href: ALL_PERMISSIONS, label: "Which apps can still move my coins?" },
  },
];
