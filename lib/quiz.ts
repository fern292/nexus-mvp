export const QUIZ = "/guides/quiz";

export interface QuizQuestion {
  id: string;
  /** In English, which is also the key of each translation, as is everything below. */
  question: string;
  answers: string[];
  /** Which of the answers is right, from 0. */
  right: number;
  why: string;
}

/** Other questions than in the lessons (lib/lessons.ts), though the same six subjects. */
export const QUESTIONS: QuizQuestion[] = [
  {
    id: "undo",
    question: "You sent coins to the wrong address. Who can get them back?",
    answers: ["Your bank", "The maker of your wallet app", "Only whoever has that address"],
    right: 2,
    why: "Nobody else can undo a payment. So send a small amount first, and compare the address before you send the rest.",
  },
  {
    id: "phrase",
    question: "Where is the best place for your recovery phrase?",
    answers: [
      "On paper, in a safe place at home",
      "In a photo on your phone",
      "In an email to yourself",
    ],
    right: 0,
    why: "Photos and emails are copied to the internet, where someone can find them. Paper can't be broken into from far away.",
  },
  {
    id: "stable",
    question: "What is a stablecoin?",
    answers: [
      "A coin that always goes up slowly",
      "A coin that is meant to stay at $1",
      "A coin from a government",
    ],
    right: 1,
    why: "One stablecoin should always be worth about one dollar. Most hold to that, but some have lost it, and a few never came back.",
  },
  {
    id: "fall",
    question: "Your coin fell by 50%. How much must it rise to be back where it was?",
    answers: ["50%", "75%", "100%"],
    right: 2,
    why: "From $100 to $50 is half off. From $50 back to $100 is double. That is why a deep fall takes so long to make up.",
  },
  {
    id: "cap",
    question: "One coin costs $0.01 and another costs $1,000. Which one is cheaper?",
    answers: [
      "The one at $0.01",
      "You can't tell from the price alone",
      "The one at $1,000, as it is worth more",
    ],
    right: 1,
    why: "It depends on how many coins there are. A trillion coins at one cent are worth 10 billion dollars together, and need a lot of money to rise.",
  },
  {
    id: "helpdesk",
    question:
      "Someone from “support” writes to you first and wants to share your screen. What do you do?",
    answers: [
      "Stop, and look up the company's real website yourself",
      "Let them help, but watch closely",
      "Give them only your password",
    ],
    right: 0,
    why: "A real helpdesk doesn't write to you first. With your screen, a thief can see everything they need.",
  },
  {
    id: "fee",
    question: "What is a network fee?",
    answers: [
      "A tax for the government",
      "What Folioheron asks",
      "What you pay the network for handling your payment",
    ],
    right: 2,
    why: "It goes to the computers that keep the list. It is higher when many people send at the same time, so waiting can save money.",
  },
  {
    id: "swap",
    question: "You swap Bitcoin for Ethereum and never touch dollars. Can there be tax?",
    answers: [
      "Yes, in many countries a swap counts as a sale",
      "No, only dollars are taxed",
      "Only if you lose money",
    ],
    right: 0,
    why: "In the United States and many other countries you sold the Bitcoin that day, for what it was worth. So write swaps down too.",
  },
  {
    id: "spread",
    question: "You have ten different coins. Is your risk well spread?",
    answers: [
      "Yes, ten is plenty",
      "Not really, as most coins fall together",
      "Yes, if they are all small coins",
    ],
    right: 1,
    why: "On a bad day for Bitcoin nearly every other coin falls too, and small ones often fall more.",
  },
  {
    id: "yield",
    question: "A website promises 2% profit every day, guaranteed. What does that tell you?",
    answers: ["That they are good at trading", "That you should start small", "That it is a scam"],
    right: 2,
    why: "2% a day would turn $1,000 into more than a million within a year. Nobody can guarantee a profit, and whoever says so is lying.",
  },
];

/** What a number of right answers says, without making anyone feel bad. */
export const praise = (right: number, of = QUESTIONS.length) =>
  right === of
    ? "All of them right. You know your way around!"
    : right >= of * 0.7
      ? "Well done. You know most of what matters."
      : right >= of * 0.4
        ? "A good start. The lessons fill in the rest."
        : "Now you know where to begin. The lessons explain it all from the start.";
