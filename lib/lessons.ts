export const LEARN = "/guides/learn-crypto";

export interface Lesson {
  id: string;
  /** In English, which is also the key of each translation, as is everything below. */
  title: string;
  text: string[];
  /** Where to read on. */
  more: { href: string; label: string };
  question: string;
  answers: string[];
  /** Which of the answers is right, from 0. */
  right: number;
  why: string;
}

export const LESSONS: Lesson[] = [
  {
    id: "what",
    title: "What is crypto?",
    text: [
      "Crypto is money that exists only on computers, without a bank behind it. Thousands of computers all over the world keep the same list of who has what. That list is called a blockchain.",
      "Bitcoin was the first, in 2009. Today there are thousands of others, called coins or tokens. Most of them are small, and many disappear again.",
    ],
    more: { href: "/guides/what-is-bitcoin", label: "What is Bitcoin?" },
    question: "Who keeps track of who has which coins?",
    answers: [
      "One large bank",
      "Thousands of computers that all keep the same list",
      "The government",
    ],
    right: 1,
    why: "Nobody is in charge of the list alone. That is why nobody can secretly change it, and also why nobody can undo a mistake for you.",
  },
  {
    id: "where",
    title: "Where do you keep it?",
    text: [
      "The easiest way is an exchange, a company where you buy and sell coins, a bit like a bank. It holds the coins for you. If it fails, you can lose them.",
      "The other way is a wallet of your own, an app or a small device. You get a recovery phrase of 12 or 24 words. Whoever has those words has the coins, and whoever loses them loses the coins.",
    ],
    more: { href: "/guides/what-is-a-crypto-wallet", label: "What is a crypto wallet?" },
    question: "Who should you give your recovery phrase to?",
    answers: ["The helpdesk, when they ask for it", "A friend who knows about crypto", "Nobody"],
    right: 2,
    why: "Whoever has the words can take everything. No real company or helper ever needs them.",
  },
  {
    id: "price",
    title: "Why do prices jump so much?",
    text: [
      "A coin is worth what people pay for it at that moment. When many want to buy, the price goes up. When many want to sell, it falls, sometimes by half within weeks.",
      "Bitcoin has lost more than three quarters of its value several times. It came back from earlier crashes, but most smaller coins never did, and nobody can promise it for the next one.",
    ],
    more: { href: "/market/records", label: "How far from their record?" },
    question: "How much should you put in?",
    answers: [
      "Only what you could lose without getting into trouble",
      "Everything, before the price goes up",
      "What you can borrow",
    ],
    right: 0,
    why: "Nobody knows what a price will do next. Money for the rent or for emergencies doesn't belong in crypto.",
  },
  {
    id: "first",
    title: "How do you buy your first coin?",
    text: [
      "You open an account at a well-known exchange, show who you are and send money from your bank. You don't need a whole bitcoin. A few dollars' worth is fine to start with.",
      "Look at the fees before you buy. And you don't have to buy everything at once. Many people buy a small amount every month, so that one bad day matters less.",
    ],
    more: { href: "/market/buying-regularly", label: "What if I had bought crypto every month?" },
    question: "One bitcoin costs too much for you. What now?",
    answers: [
      "Then you can't have any",
      "You can buy a small part of one",
      "Buy another coin, as a low price means it is cheap",
    ],
    right: 1,
    why: "Every bitcoin can be split into 100 million parts. And the price of one coin doesn't say whether it is cheap: that also depends on how many there are.",
  },
  {
    id: "scams",
    title: "How do you stay safe?",
    text: [
      "Scammers love crypto, because a payment can't be undone. They promise profits, pretend to be a helpdesk or a famous person, or chat with you for weeks before they bring up money.",
      "Two rules stop almost all of them. Never send coins to get more back. And never let anyone hurry you.",
    ],
    more: { href: "/market/scam-check", label: "Is this a crypto scam?" },
    question: "Someone promises to double the coins you send. What is it?",
    answers: [
      "A scam, always",
      "Fine, if a famous person says it",
      "Worth trying with a small amount",
    ],
    right: 0,
    why: "Nobody gives away money like this. Videos and voices of famous people are often fake.",
  },
  {
    id: "taxes",
    title: "What about taxes?",
    text: [
      "In most countries you pay tax on what you gain when you sell. Swapping one coin for another often counts as selling too. Just having coins usually doesn't.",
      "So write down from the first day what you bought, when, and what you paid. Finding that out years later is hard.",
    ],
    more: { href: "/guides/how-crypto-taxes-work", label: "How do crypto taxes work?" },
    question: "What should you write down from the first day?",
    answers: [
      "Nothing, until the tax office asks",
      "Only what you sold",
      "What you bought, when, and what you paid",
    ],
    right: 2,
    why: "Without what you paid, you can't show what you gained, and you may pay too much. Folioheron can keep this list for you.",
  },
];
