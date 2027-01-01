import { ACCOUNTANT } from "@/lib/accountant-page";
import { BUY_MORE } from "@/lib/buy-more";
import { TIMING } from "@/lib/buy-timing";
import { CHECKUP } from "@/lib/checkup-notes";
import { CHILDREN } from "@/lib/children";
import { CRASHES } from "@/lib/crash-list";
import { EARNED } from "@/lib/earned";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import { FIXING } from "@/lib/gaps";
import { INFLATION } from "@/lib/inflation";
import { LOAN_WATCH } from "@/lib/loan";
import { NEVER_SOLD } from "@/lib/never-sold";
import { SELL_PLAN } from "@/lib/sell-plan";
import { SET_ASIDE } from "@/lib/set-aside";
import { SPENT } from "@/lib/spent";
import { TOGETHER } from "@/lib/together";
import { type Tool, TOOL_GROUPS } from "@/lib/tools";
import { WHERE_KEPT } from "@/lib/where-kept";

/** Under the coins on the portfolio page, closed until someone wants them. */
const GROUPS = [
  {
    title: "How am I doing?",
    about: "A checkup, your gains, and how you compare",
    pages: [
      CHECKUP,
      "/portfolio/compare",
      "/portfolio/year",
      EARNED,
      TIMING,
      NEVER_SOLD,
      INFLATION,
      TOGETHER,
    ],
  },
  {
    title: "Plan ahead",
    about: "The mix you want, your selling plan, and what a crash would do",
    pages: [
      "/portfolio/targets",
      "/portfolio/plan",
      BUY_MORE,
      SELL_PLAN,
      "/portfolio/sell",
      CRASHES,
    ],
  },
  {
    title: "Taxes and records",
    about: "Purchases, sales, fees and your tax report",
    pages: [
      "/portfolio/history",
      "/portfolio/taxes",
      SET_ASIDE,
      "/portfolio/losses",
      "/portfolio/fees",
      SPENT,
      ACCOUNTANT,
    ],
  },
  {
    title: "Keep it in order",
    about: "Missing records, where coins are kept, notes and family",
    pages: [
      FIXING,
      WHERE_KEPT,
      LOAN_WATCH,
      "/portfolio/nfts",
      "/portfolio/notes",
      FAMILY_SHEET,
      CHILDREN,
    ],
  },
];

const ALL = TOOL_GROUPS.flatMap(({ tools }) => tools);

/** With the names that the list of all tools has for them. */
export const PORTFOLIO_TOOLS = GROUPS.map(({ title, about, pages }) => ({
  title,
  about,
  tools: pages
    .map((page) => ALL.find(({ href }) => href === page))
    .filter((tool): tool is Tool => tool !== undefined),
}));
