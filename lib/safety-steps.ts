import { CHECK_ADDRESS } from "@/lib/check-address";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import { SCAM_CHECK } from "@/lib/scam-signs";

export const SAFETY = "/market/safety-checklist";

/** Which steps are for whom. In English, which is also the key of each translation. */
export const PARTS = {
  everyone: "For everyone",
  exchange: "If you have coins at an exchange",
  wallet: "If you have a wallet of your own",
} as const;
export type Part = keyof typeof PARTS;

export interface SafetyStep {
  id: string;
  part: Part;
  text: string;
  how: string;
  /** A page of Folioheron that helps with it. */
  link?: { href: string; label: string };
}

/** The most important ones of each part are first. */
export const STEPS: SafetyStep[] = [
  {
    id: "email",
    part: "everyone",
    text: "My email has a password I use nowhere else, and two-step login",
    how: "Whoever gets into your email can ask for new passwords everywhere else. You find two-step login in the security settings of your email.",
  },
  {
    id: "passwords",
    part: "everyone",
    text: "A password manager remembers my passwords",
    how: "It makes a long password for each website, and you only have to remember one. It also doesn't fill in a password on a fake website.",
  },
  {
    id: "updates",
    part: "everyone",
    text: "My phone and computer update themselves",
    how: "Updates close the holes that thieves use. Switch on automatic updates in the settings.",
  },
  {
    id: "never-share",
    part: "everyone",
    text: "I never give anyone a code, a password or my screen",
    how: "No real company calls to ask for these. Hang up, and call the number on their own website.",
    link: { href: SCAM_CHECK, label: "Is this a crypto scam?" },
  },
  {
    id: "exchange-login",
    part: "exchange",
    text: "Logging in takes a second step from an app or a key",
    how: "Codes by text message are better than nothing, but thieves can take over a phone number. An app such as Google Authenticator or a passkey is safer.",
  },
  {
    id: "exchange-list",
    part: "exchange",
    text: "Coins can only be sent to addresses I approved",
    how: "Many exchanges have a list of allowed addresses, often with a day of waiting for new ones. That gives you time if someone gets in.",
  },
  {
    id: "exchange-bookmark",
    part: "exchange",
    text: "I open the exchange from a bookmark or its own app",
    how: "Fake websites buy ads above the real one in search results. Save the right address once, and always use that.",
  },
  {
    id: "phrase-paper",
    part: "wallet",
    text: "My recovery phrase is on paper or metal, not on a phone or computer",
    how: "A photo or a file can be copied without you noticing. If yours was ever in one, make a new wallet and move your coins there.",
  },
  {
    id: "phrase-second",
    part: "wallet",
    text: "A second copy of it is in another safe place",
    how: "A fire or a flood can take one of them. Choose a place only you or someone you fully trust can get to.",
  },
  {
    id: "device",
    part: "wallet",
    text: "Larger amounts are on a device made for it",
    how: "A Ledger, Trezor or similar device keeps the keys away from the internet. Buy it from its maker, never second-hand.",
  },
  {
    id: "test-first",
    part: "wallet",
    text: "I check the whole address and send a small amount first",
    how: "A payment can't be undone. Thieves send you tiny amounts from addresses that look like yours, hoping you copy the wrong one.",
    link: { href: CHECK_ADDRESS, label: "Check an address before you send" },
  },
  {
    id: "permissions",
    part: "wallet",
    text: "I took back old permissions",
    how: "Websites you used once may still be allowed to take coins from your wallet. Wallets in Folioheron shows them for each wallet.",
    link: { href: "/wallets", label: "Your wallets" },
  },
  {
    id: "family",
    part: "wallet",
    text: "Someone I trust knows how to find everything",
    how: "Without that, the coins can be lost to your family. Say where things are, not what the phrase is.",
    link: { href: FAMILY_SHEET, label: "A sheet for your family" },
  },
];

const KNOWN = new Set(STEPS.map((s) => s.id));

/** What a browser remembers, without what isn't a step or isn't one anymore. */
export function readDone(saved: string | null): ReadonlySet<string> {
  return new Set((saved ?? "").split(",").filter((id) => KNOWN.has(id)));
}
