import type { IconName } from "@/components/icons";

export const ABOUT = "/about";

/** Why Folioheron exists, in one sentence. */
export const CORE_VALUE = "We help you see your crypto clearly, so you can decide with confidence.";

/** What every page has to live up to. On the front page and on the page about Folioheron. */
export const VALUES: Array<{ icon: IconName; title: string; text: string }> = [
  {
    icon: "eye",
    title: "Clear",
    text: "Plain words and simple pages that anyone can understand.",
  },
  {
    icon: "check",
    title: "Honest",
    text: "We show losses as plainly as gains, and never tell you what to buy.",
  },
  {
    icon: "lock",
    title: "Safe",
    text: "We can look, but never move your coins. We don't ask for your name or phone number.",
  },
];
