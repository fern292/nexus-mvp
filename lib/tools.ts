import { AS_LARGE_AS } from "@/lib/as-large-as";
import { HOW_BUMPY } from "@/lib/bumps";
import { BUYING_REGULARLY } from "@/lib/buying-regularly";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { TRANSACTION } from "@/lib/transaction";
import { WHICH_WALLET } from "@/lib/which-wallet";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { WRONG_ADDRESS } from "@/lib/wrong-address";
import { SCAMMED } from "@/lib/scammed";
import { CHANGE_NETWORK } from "@/lib/change-network";
import { COIN_DROPPED } from "@/lib/coin-dropped";
import { ATM } from "@/lib/atm";
import { UNSTAKE } from "@/lib/unstake";
import { LOST_DEVICE } from "@/lib/lost-device";
import { STUCK_PAYMENT } from "@/lib/stuck-payment";
import { INHERITED } from "@/lib/inherited";
import { TOO_GOOD } from "@/lib/too-good";
import { SEND_ABROAD } from "@/lib/send-abroad";
import { MET_ONLINE } from "@/lib/met-online";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { MOVING } from "@/lib/moving";
import { CHARITY } from "@/lib/charity";
import { CRYPTO_CARD } from "@/lib/crypto-card";
import { DIVORCE } from "@/lib/divorce";
import { PAID_IN_CRYPTO } from "@/lib/paid-in-crypto";
import { RETIREMENT } from "@/lib/retirement";
import { INSURED } from "@/lib/insured";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";
import { REAL_MESSAGE } from "@/lib/real-message";
import { TAX_LETTER } from "@/lib/tax-letter";
import { BANKRUPT } from "@/lib/exchange-bankrupt";
import { GIVE_FAMILY } from "@/lib/give-family";
import { TAKE_CRYPTO } from "@/lib/take-crypto";
import { TRUST_EXCHANGE } from "@/lib/trust-exchange";
import { FAMILY_SCAM } from "@/lib/family-scam";
import { BORROWED_TRADING } from "@/lib/borrowed-trading";
import { ORDER_TYPES } from "@/lib/order-types";
import { BUY_WITH_CRYPTO } from "@/lib/buy-with-crypto";
import { SELL_ALL } from "@/lib/sell-all";
import { STILL_ALIVE } from "@/lib/still-alive";
import { WALLET_ASKS } from "@/lib/wallet-asks";
import { FREE_COIN } from "@/lib/free-coin";
import { BACKUP_TEST } from "@/lib/backup-test";
import { GET_PAID } from "@/lib/get-paid";
import { HOW_MUCH } from "@/lib/how-much";
import { CHILDREN } from "@/lib/children";
import { TIMING } from "@/lib/buy-timing";
import { CHECKUP } from "@/lib/checkup-notes";
import { INFLATION } from "@/lib/inflation";
import { FIXING } from "@/lib/gaps";
import { ACCOUNTANT } from "@/lib/accountant-page";
import { ALL_PERMISSIONS } from "@/lib/permissions-page";
import { SET_ASIDE } from "@/lib/set-aside";
import { SPENT } from "@/lib/spent";
import { WHERE_KEPT } from "@/lib/where-kept";
import { SELL_PLAN } from "@/lib/sell-plan";
import { CONVERTER } from "@/lib/convert";
import { CRASHES } from "@/lib/crash-list";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import { NETWORK_FEES } from "@/lib/fee-list";
import { HAD_BOUGHT } from "@/lib/had-bought";
import { HALVING } from "@/lib/halving";
import { LOAN, LOAN_WATCH } from "@/lib/loan";
import { MONTHS } from "@/lib/months";
import { BITCOIN_SHARE } from "@/lib/bitcoin-share";
import { LIVE_OFF } from "@/lib/live-off";
import { NEW_NAMES } from "@/lib/new-names";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { FUNDS_PAGE } from "@/lib/funds";
import { MINING } from "@/lib/mining";
import { ON_THIS_DAY } from "@/lib/on-this-day";
import { BUY_MORE } from "@/lib/buy-more";
import { MOOD } from "@/lib/mood";
import { PRICE_BOX } from "@/lib/price-box";
import { PROFIT } from "@/lib/profit";
import { RECORDS } from "@/lib/record-list";
import { STABLECOINS } from "@/lib/stable-list";
import { CALENDAR } from "@/lib/calendar";
import { LEARN } from "@/lib/lessons";
import { QUIZ } from "@/lib/quiz";
import { NEVER_SOLD } from "@/lib/never-sold";
import { TOGETHER } from "@/lib/together";
import { EARNED } from "@/lib/earned";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { PRACTICE } from "@/lib/practice";
import { SAFETY } from "@/lib/safety-steps";
import { STAKING } from "@/lib/staking";
import { COINS_TO_COME } from "@/lib/supply-list";
import { WORD_LIST } from "@/lib/word-list";

/** Where anyone finds every calculator and list. */
export const TOOLS = "/tools";

export interface Tool {
  href: string;
  name: string;
  /** One sentence, with the words someone would search for. */
  about: string;
}

export interface ToolGroup {
  id: string;
  title: string;
  /** Whether these are about someone's own coins, and so ask to sign in. */
  isOwn: boolean;
  tools: Tool[];
}

/** In English, which is also the key of each translation. A new page belongs in here as well. */
export const TOOL_GROUPS: ToolGroup[] = [
  {
    id: "calculators",
    title: "Work something out",
    isOwn: false,
    tools: [
      {
        href: PROFIT,
        name: "Crypto profit calculator",
        about: "What you gain or lose when you sell, with the fees.",
      },
      {
        href: CONVERTER,
        name: "Crypto converter",
        about: "What a coin is worth in dollars, euros or another currency.",
      },
      {
        href: STAKING,
        name: "Staking calculator",
        about: "What a coin could earn in a year, like interest.",
      },
      {
        href: LOAN,
        name: "Crypto loan calculator",
        about: "At which price a lender would sell the coins you put up for a loan.",
      },
      {
        href: EXCHANGE_FEES,
        name: "What will my exchange charge me?",
        about: "What Coinbase, Kraken, Binance and others keep of the same purchase.",
      },
      {
        href: MINING,
        name: "Is it worth mining Bitcoin at home?",
        about: "What a machine earns today, less what its electricity costs.",
      },
      {
        href: HOW_MUCH,
        name: "How much should I put in?",
        about: "An amount you could lose without it hurting you.",
      },
      {
        href: GET_PAID,
        name: "Get paid in crypto",
        about: "A payment request with a code that the other side scans.",
      },
      {
        href: LIVE_OFF,
        name: "Could I live off my coins?",
        about: "How long they would last if you sold a little every month.",
      },
      {
        href: HAD_BOUGHT,
        name: "What if I had bought?",
        about: "What a purchase on a day in the past would be worth now.",
      },
      {
        href: BUYING_REGULARLY,
        name: "What if I had bought crypto every month?",
        about: "The same small amount, week after week or month after month.",
      },
      {
        href: AS_LARGE_AS,
        name: "What if a coin was as large as Bitcoin?",
        about: "The price a coin would have with the market cap of another.",
      },
    ],
  },
  {
    id: "market",
    title: "See how the market is doing",
    isOwn: false,
    tools: [
      {
        href: "/market",
        name: "Market Watch",
        about: "The thousand largest coins with their prices.",
      },
      {
        href: "/market/today",
        name: "Crypto today",
        about: "The biggest winners and losers of the last 24 hours.",
      },
      {
        href: MOOD,
        name: "Is the market fearful or greedy?",
        about: "The mood from 0 to 100, and how it was over the last year.",
      },
      {
        href: BITCOIN_SHARE,
        name: "Is money moving to smaller coins?",
        about: "Bitcoin's share of the market over the last year, also called dominance.",
      },
      {
        href: NETWORK_FEES,
        name: "What does it cost to send right now?",
        about: "Network fees, also called gas, on Bitcoin, Ethereum, Solana and more.",
      },
      {
        href: STABLECOINS,
        name: "Are stablecoins at $1?",
        about: "Whether USDT, USDC and others are where they should be.",
      },
      {
        href: RECORDS,
        name: "How far from their record?",
        about: "The highest price each large coin ever had.",
      },
      {
        href: COINS_TO_COME,
        name: "Which coins have many more to come?",
        about: "How many of each large coin aren't out yet.",
      },
      {
        href: HALVING,
        name: "When is the next Bitcoin halving?",
        about: "A countdown, and what the price did after earlier ones.",
      },
      {
        href: MONTHS,
        name: "Bitcoin month by month",
        about: "How much the price rose or fell in each month since 2013",
      },
      {
        href: ON_THIS_DAY,
        name: "Bitcoin on this day",
        about: "The price on the same date in earlier years, and what happened.",
      },
      {
        href: "/market/famous-wallets",
        name: "Famous wallets",
        about: "What well-known people and companies hold.",
      },
      {
        href: "/market/big-moves",
        name: "Big moves",
        about: "The latest large amounts those wallets sent or received.",
      },
    ],
  },
  {
    id: "coins",
    title: "Look into a coin or an address",
    isOwn: false,
    tools: [
      {
        href: PRACTICE,
        name: "Practice with pretend money",
        about: "Buy and sell coins at real prices without risking anything.",
      },
      {
        href: CALENDAR,
        name: "Crypto calendar",
        about: "Tax deadlines, interest rates, inflation numbers and the next halving.",
      },
      {
        href: TRANSACTION,
        name: "What is this transaction?",
        about: "Paste a link, and read who sent what and what it cost.",
      },
      {
        href: CHECK_WEBSITE,
        name: "Is this website real?",
        about: "Whether a link leads to a real exchange or wallet, or to a copy.",
      },
      {
        href: SCAM_CHECK,
        name: "Is this a crypto scam?",
        about: "Tick what fits a message, call or offer, and see whether to stay away.",
      },
      {
        href: SELL_ALL,
        name: "Could I sell all of it?",
        about: "How much you have, next to how much is traded in a day.",
      },
      {
        href: STILL_ALIVE,
        name: "Is this coin still alive?",
        about: "Signs that a coin was given up by its makers and buyers.",
      },
      {
        href: WALLET_ASKS,
        name: "What is my wallet asking me?",
        about: "What Connect, Sign and Approve mean, and when to say no.",
      },
      {
        href: FREE_COIN,
        name: "Is this free coin real?",
        about: "Gifts, prizes and coins that show up on their own.",
      },
      {
        href: BACKUP_TEST,
        name: "Would my backup work?",
        about: "Test your recovery phrase before you need it.",
      },
      {
        href: CHANGE_NETWORK,
        name: "Move coins to another network",
        about: "The safe way for each case, and how long it takes.",
      },
      {
        href: COIN_DROPPED,
        name: "My exchange is dropping my coin",
        about: "What to do, and how much time you have.",
      },
      {
        href: ATM,
        name: "Is this crypto ATM a good deal?",
        about: "See what the machine really keeps, before you put in any money.",
      },
      {
        href: UNSTAKE,
        name: "Can I get my staked coins back?",
        about: "How long each coin stays locked, and what can go wrong.",
      },
      {
        href: LOST_DEVICE,
        name: "My phone or wallet was lost or stolen",
        about: "What to do in the first hour, in the right order.",
      },
      {
        href: STUCK_PAYMENT,
        name: "My payment is stuck",
        about: "Why it hasn't arrived, and how to speed it up or cancel it.",
      },
      {
        href: INHERITED,
        name: "I inherited crypto",
        about: "How to find it, move it safely, and what to ask a tax adviser.",
      },
      {
        href: TOO_GOOD,
        name: "Is this interest rate too good to be true?",
        about: "What it comes to in a year, and how similar offers ended.",
      },
      {
        href: SEND_ABROAD,
        name: "Send money abroad",
        about: "What arrives by crypto, and by a regular money transfer.",
      },
      {
        href: MET_ONLINE,
        name: "Someone I met online wants me to invest",
        about: "How this scam usually goes, and what to do at each step.",
      },
      {
        href: ACCOUNT_LOCKED,
        name: "My exchange locked my account",
        about: "Why it happens, what to send, and where to complain.",
      },
      {
        href: MOVING,
        name: "I'm moving to another country",
        about: "What to sort out for your coins, accounts and taxes before you go.",
      },
      {
        href: CHARITY,
        name: "Give crypto to charity",
        about: "Coins or money, how to check the charity, and which papers you need.",
      },
      {
        href: CRYPTO_CARD,
        name: "Is a crypto card worth it?",
        about: "What it brings or costs in a year, next to your normal card.",
      },
      {
        href: DIVORCE,
        name: "Crypto in a divorce",
        about: "How coins are found, valued and split, and what to write down.",
      },
      {
        href: PAID_IN_CRYPTO,
        name: "I get paid in crypto for my work",
        about: "What to put on an invoice, and how much to keep for taxes.",
      },
      {
        href: RETIREMENT,
        name: "Crypto in a retirement account",
        about: "Coins of your own, a fund or an account with real coins, after fees and taxes.",
      },
      {
        href: INSURED,
        name: "Is my crypto insured?",
        about: "What is and isn't covered, wherever your crypto is.",
      },
      {
        href: SECURE_ACCOUNTS,
        name: "Secure my accounts",
        about: "Email, phone number, passwords and exchange, in the right order.",
      },
      {
        href: REAL_MESSAGE,
        name: "Is this message really from my exchange?",
        about: "Real or fake emails, texts and calls, and what to do if you already clicked.",
      },
      {
        href: TAX_LETTER,
        name: "I got a letter from the tax office about crypto",
        about: "What the letter means, what to gather, and when to get help.",
      },
      {
        href: BANKRUPT,
        name: "My exchange went bankrupt",
        about: "How to claim your money, and what came back in other cases.",
      },
      {
        href: GIVE_FAMILY,
        name: "Give crypto to a friend or family member",
        about: "The easiest way to do it, and when it matters for taxes.",
      },
      {
        href: TAKE_CRYPTO,
        name: "Take crypto payments in my shop",
        about: "What it costs next to cards, and how to avoid price swings.",
      },
      {
        href: TRUST_EXCHANGE,
        name: "Can I trust this exchange?",
        about: "What to check before you open an account or send money.",
      },
      {
        href: FAMILY_SCAM,
        name: "Someone in my family is being scammed",
        about: "How to talk to them, and how to stop the next payment.",
      },
      {
        href: BORROWED_TRADING,
        name: "Trading with borrowed money",
        about: "How small a move of the price takes everything you put in.",
      },
      {
        href: ORDER_TYPES,
        name: "Which kind of order should I use?",
        about: "Buying right away, at a set price, or selling by itself if the price falls.",
      },
      {
        href: BUY_WITH_CRYPTO,
        name: "Buy a house or car with crypto",
        about: "What the bank or seller wants to see, and what it means for taxes.",
      },
      {
        href: SCAMMED,
        name: "I was scammed, what now?",
        about: "The first hour, and where to report it in your country.",
      },
      {
        href: WRONG_ADDRESS,
        name: "I sent coins to the wrong place",
        about: "Whether you can get them back, and whom to ask.",
      },
      {
        href: SAFETY,
        name: "Crypto safety checklist",
        about: "Simple steps against theft and loss, to tick when they're done.",
      },
      {
        href: NEW_NAMES,
        name: "Has my coin changed its name?",
        about: "Coins that were renamed or swapped, such as MATIC, and what to do.",
      },
      {
        href: CHECK_ADDRESS,
        name: "Check an address before you send",
        about: "Typing mistakes, the wrong network, and signs of a scam.",
      },
      {
        href: FUNDS_PAGE,
        name: "A Bitcoin fund or the coin itself?",
        about: "What funds such as IBIT cost each year, also called ETFs.",
      },
      {
        href: "/market/compare",
        name: "Compare two coins",
        about: "Price, size and change next to each other, with a chart.",
      },
      {
        href: HOW_BUMPY,
        name: "How bumpy is a coin?",
        about: "How much its price jumps around, which says how risky it is.",
      },
    ],
  },
  {
    id: "learn",
    title: "Learn and share",
    isOwn: false,
    tools: [
      {
        href: LEARN,
        name: "Learn crypto in 10 minutes",
        about: "Six short lessons for complete beginners, with one question each",
      },
      {
        href: WHICH_WALLET,
        name: "Which wallet suits me?",
        about: "Four questions, and the kind of wallet that fits you.",
      },
      {
        href: MOVE_OFF,
        name: "Move my coins off an exchange",
        about: "Step by step to a wallet of your own, with a small test first.",
      },
      {
        href: QUIZ,
        name: "A short crypto quiz",
        about: "Ten questions, with a plain explanation after each one",
      },
      {
        href: "/guides",
        name: "Short guides",
        about: "Crypto in plain words, about two minutes each",
      },
      {
        href: WORD_LIST,
        name: "Crypto words, explained simply",
        about: "From airdrop to whale: look up a word you came across.",
      },
      {
        href: PRICE_BOX,
        name: "Show a price on your own website",
        about: "A small box with a live price, free to use.",
      },
    ],
  },
  {
    id: "yours",
    title: "For your own coins",
    isOwn: true,
    tools: [
      {
        href: CHECKUP,
        name: "Portfolio checkup",
        about: "What stands out about your coins, in plain words.",
      },
      {
        href: FIXING,
        name: "What needs fixing?",
        about: "What is missing in your records, with a button to put each right.",
      },
      {
        href: WHERE_KEPT,
        name: "Where are my coins kept?",
        about: "How much is at exchanges, and what you'd lose if one failed.",
      },
      {
        href: CRASHES,
        name: "What if a crash came?",
        about: "What the crashes of the past would do to the coins you have now.",
      },
      {
        href: TIMING,
        name: "Did I buy at a good time?",
        about: "Each purchase next to the lowest and highest price of that year.",
      },
      {
        href: INFLATION,
        name: "Did I beat inflation?",
        about: "Whether your coins grew faster than prices in the shops.",
      },
      {
        href: SPENT,
        name: "What did I spend?",
        about: "Coins you paid with or gave away, and what they'd be worth now.",
      },
      {
        href: BUY_MORE,
        name: "What if I buy more?",
        about: "Your new average price, before you buy.",
      },
      {
        href: SELL_PLAN,
        name: "Selling plan",
        about: "Write down at which prices you want to sell some, and hear when one is reached.",
      },
      {
        href: LOAN_WATCH,
        name: "Loan watch",
        about: "Save a loan and get a warning before the lender would sell your coins.",
      },
      {
        href: NEVER_SOLD,
        name: "What if I had never sold?",
        about: "What your sold coins would be worth now.",
      },
      {
        href: TOGETHER,
        name: "Do my coins move together?",
        about: "Whether your coins really spread your risk.",
      },
      {
        href: EARNED,
        name: "What have my coins earned?",
        about: "Your rewards and staking, by month and by coin.",
      },
      {
        href: "/portfolio/compare",
        name: "Compare with Bitcoin",
        about: "Whether you'd have done better just holding Bitcoin.",
      },
      {
        href: "/portfolio/sell",
        name: "What if I sold today?",
        about: "Your gain or loss on each coin, and the tax on it.",
      },
      {
        href: "/portfolio/losses",
        name: "Losses you could use",
        about: "Coins you could sell at a loss to pay less tax.",
      },
      {
        href: SET_ASIDE,
        name: "Money to set aside for taxes",
        about: "An estimate of what this year's sales may cost you.",
      },
      {
        href: "/portfolio/taxes",
        name: "Tax report",
        about: "Your sales of a year, ready for your tax return.",
      },
      {
        href: ACCOUNTANT,
        name: "A folder for your accountant",
        about: "Your tax report and all records in one download.",
      },
      {
        href: "/portfolio/history",
        name: "Purchases and sales",
        about: "Everything you bought and sold, in one list.",
      },
      {
        href: "/portfolio/targets",
        name: "Target mix",
        about: "How much of each coin you want, and what to buy or sell for that.",
      },
      {
        href: "/portfolio/plan",
        name: "Buying regularly",
        about: "A plan with reminders for your next purchase.",
      },
      {
        href: "/portfolio/year",
        name: "Year in review",
        about: "How your year went, with its best and worst moments.",
      },
      {
        href: "/portfolio/fees",
        name: "Fees paid",
        about: "What sending and swapping cost you.",
      },
      {
        href: ALL_PERMISSIONS,
        name: "Which apps can still move my coins?",
        about: "Permissions your wallets gave, and which of them to cancel.",
      },
      {
        href: CHILDREN,
        name: "Crypto for your children",
        about: "Set some of your coins aside for each child, and watch them grow.",
      },
      {
        href: FAMILY_SHEET,
        name: "A sheet for your family",
        about: "A page to print that says which coins you have and where.",
      },
      {
        href: "/portfolio/notes",
        name: "Notes and reminders",
        about: "Why you bought a coin, and when to look at it again.",
      },
      {
        href: "/portfolio/nfts",
        name: "NFTs",
        about: "The pictures and collectibles in your wallets.",
      },
      {
        href: "/alerts",
        name: "Alerts",
        about: "A message when a price, a fee or your total gets where you want it.",
      },
    ],
  },
];

/** Without capitals and accents, so that "taxa" and "Táxa" are the same. */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** The groups with what fits every word that was typed, in someone's own language or in English. */
export function findTools(query: string, tr: (text: string) => string): ToolGroup[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  const fits = ({ name, about }: Tool, title: string) => {
    const text = plain([name, about, title].flatMap((t) => [t, tr(t)]).join(" "));
    return words.every((word) => text.includes(word));
  };
  return TOOL_GROUPS.map((group) => ({
    ...group,
    tools: group.tools.filter((tool) => fits(tool, group.title)),
  })).filter((group) => group.tools.length > 0);
}
