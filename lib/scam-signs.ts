export const SCAM_CHECK = "/market/scam-check";

export interface ScamSign {
  id: string;
  /** Whether it alone is enough to stop, as nothing real works like this. */
  isCertain: boolean;
  /** In English, which is also the key of each translation. */
  text: string;
  why: string;
}

export const SIGNS: ScamSign[] = [
  {
    id: "phrase",
    isCertain: true,
    text: "Someone asks for my recovery phrase, my secret key or a code I got",
    why: "Whoever has these can take everything. No company, wallet maker or helper ever needs them.",
  },
  {
    id: "double",
    isCertain: true,
    text: "I have to send coins first, and will get more back",
    why: "Nobody gives away money like this. What you send is gone, and nothing comes back.",
  },
  {
    id: "promise",
    isCertain: true,
    text: "A profit is promised, or they say I can't lose",
    why: "Prices go up and down, and nobody can promise a profit. Only scams do.",
  },
  {
    id: "fee",
    isCertain: true,
    text: "I have to pay a fee or a tax before I can take my money out",
    why: "The money on the screen isn't real. After this fee there is always another one.",
  },
  {
    id: "danger",
    isCertain: true,
    text: "They say my account is in danger, and I must move my coins or let them see my screen",
    why: "A real bank, exchange or police officer never asks for this. Hang up, and call the number on their own website.",
  },
  {
    id: "recover",
    isCertain: true,
    text: "They offer to get back coins I lost, for a fee",
    why: "This is a second scam, aimed at people who were robbed before. Nobody can undo a crypto payment.",
  },
  {
    id: "machine",
    isCertain: true,
    text: "I have to pay a fine, a bill or bail with crypto, or at a crypto machine",
    why: "No tax office, court, police or power company asks for crypto.",
  },
  {
    id: "stranger",
    isCertain: false,
    text: "It comes from someone I only know online",
    why: "Many scammers chat kindly for weeks or months before they bring up money.",
  },
  {
    id: "hurry",
    isCertain: false,
    text: "I have to decide quickly",
    why: "Hurry keeps you from asking someone else. A good offer is still there tomorrow.",
  },
  {
    id: "secret",
    isCertain: false,
    text: "They tell me not to talk about it with my family or bank",
    why: "Whoever asks this knows that others would see through it.",
  },
  {
    id: "famous",
    isCertain: false,
    text: "A famous person or a company seems to recommend it",
    why: "Faces, voices and whole videos are easy to fake, and so are accounts with many followers.",
  },
  {
    id: "link",
    isCertain: false,
    text: "It came with a link, a file or a QR code I didn't ask for",
    why: "It can lead to a copy of a real website that takes what you type. Type the address yourself instead.",
  },
  {
    id: "prize",
    isCertain: false,
    text: "I won something, or coins I never bought showed up",
    why: "It is bait. Whatever you do to collect it can give them your coins.",
  },
  {
    id: "job",
    isCertain: false,
    text: "It is an easy job that is paid in crypto",
    why: "First you are paid a little, and then you have to put in money of your own.",
  },
];

export type ScamAnswer = "stop" | "likely" | "careful" | "none";

/** One sure sign is enough. Of the others, two together are too many. */
export function judge(ticked: ReadonlySet<string>): ScamAnswer {
  const found = SIGNS.filter((s) => ticked.has(s.id));
  if (found.some((s) => s.isCertain)) return "stop";
  return found.length > 1 ? "likely" : found.length === 1 ? "careful" : "none";
}
