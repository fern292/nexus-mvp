import { CHECK_WEBSITE } from "@/lib/check-website";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { SCAMMED } from "@/lib/scammed";

export const WALLET_ASKS = "/market/wallet-asks";

/** What a wallet can ask before it does something. */
export interface WalletAsk {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  /** How bad it can be to say yes to the wrong website. */
  risk: "low" | "high" | "never";
  means: string;
  yes?: string;
  no: string;
  link?: { href: string; label: string };
}

export const RISKS: Record<WalletAsk["risk"], string> = {
  low: "This alone can't move your coins",
  high: "Read it closely, as this can cost you coins",
  never: "Never do this",
};

/** The usual ones first. */
export const ASKS: WalletAsk[] = [
  {
    id: "connect",
    text: "Connect this website, or: Connect account",
    risk: "low",
    means: "The website gets to see your address, and with it everything you have there.",
    yes: "You opened the website yourself, and want to use it with your wallet.",
    no: "You came through an ad, a message or a link from a stranger. What follows after connecting is often the trap.",
    link: { href: CHECK_WEBSITE, label: "Is this website real?" },
  },
  {
    id: "sign-in",
    text: "Sign this message, with a text I can read",
    risk: "low",
    means:
      "You prove that the address is yours, as with a signature. Websites use it to sign you in.",
    yes: "The text says that it is for signing in, and names the website you are on.",
    no: "It names another website, or talks about coins, amounts, a permit or an order.",
  },
  {
    id: "permit",
    text: "Sign something with the words Permit, Spender, Order or Value",
    risk: "high",
    means:
      "It looks like signing in, costs no fee, and still allows someone to take coins of yours, now or later.",
    yes: "You are just swapping or selling something there yourself, and the coin and the amount are right.",
    no: "You only wanted to sign in or collect something. Then it is a trap.",
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
  {
    id: "approve",
    text: "Approve, Spending cap or Permission to use my coins",
    risk: "high",
    means:
      "The app may take that coin out of your wallet up to the amount shown, also later, until you take it back.",
    yes: "You know the app and need it for a swap. Change the amount to what you use now, instead of unlimited.",
    no: "You don't know the app, or it is about all of your collectibles.",
    link: { href: ALL_PERMISSIONS, label: "Which apps can still move my coins?" },
  },
  {
    id: "send",
    text: "Confirm a transaction",
    risk: "high",
    means:
      "Something leaves your wallet, and nobody can undo it. Most wallets show what goes out and what comes in.",
    yes: "Only what you expect goes out, and the address is right.",
    no: "More goes out than comes in, or it was only supposed to be a check, an update or a gift.",
  },
  {
    id: "network",
    text: "Add or switch to another network",
    risk: "low",
    means: "Your wallet looks at another network. Your coins stay where they are.",
    yes: "It is a well-known network, such as Base, Arbitrum or Polygon, and you want to use it.",
    no: "You never heard of the network. A made-up one can show you coins that don't exist.",
  },
  {
    id: "token",
    text: "Add a coin to my list",
    risk: "low",
    means: "Your wallet shows that coin from now on. You don't get any by it.",
    yes: "You own the coin, and took it from the website of its makers.",
    no: "Someone tells you that it is worth a lot. Anyone can make a coin with any name.",
  },
  {
    id: "unreadable",
    text: "Sign something that is only numbers and letters",
    risk: "high",
    means:
      "Nobody can see from it what you agree to. It can be anything, also giving away all you have.",
    yes: "Hardly ever. If you have to, use a wallet with little in it.",
    no: "Nearly always. A good app shows you in words what you sign.",
  },
  {
    id: "phrase",
    text: "Type in my recovery phrase or secret key",
    risk: "never",
    means:
      "Whoever has these words has your coins. A wallet only asks for them when you set it up on a new device.",
    no: "Any website, form, chat or person that asks. Also when it looks like your wallet, says that it has to be checked, or wants to help you.",
    link: { href: SCAMMED, label: "I was scammed, what now?" },
  },
];
