export const SECURE_ACCOUNTS = "/market/secure-my-accounts";

interface Choice {
  id: string;
  text: string;
  /** Good enough to go on to the next question. */
  isStrong?: boolean;
}

export interface Door {
  id: string;
  question: string;
  options: Choice[];
  /** What to do when the answer isn't strong. */
  title: string;
  answer: string;
  steps: string[];
}

/** The ways into someone's money, with the one that thieves try first at the top. */
export const DOORS: Door[] = [
  {
    id: "email",
    question: "How do you sign in to your email?",
    options: [
      {
        id: "strong",
        text: "With a passkey, a security key or an app that shows codes",
        isStrong: true,
      },
      { id: "text", text: "With a password and a code by text message" },
      { id: "password", text: "Only with a password" },
    ],
    title: "Start with your email",
    answer:
      "Whoever is in your email can ask for a new password almost everywhere else. That is why thieves try it first.",
    steps: [
      "Open the security settings of your email. With Gmail, Outlook and iCloud, they are in your account.",
      "Add a passkey, or an app that shows codes, such as Google Authenticator.",
      "Then take out codes by text message, and your phone number as a way to get back in, if you can.",
      "Write down the backup codes on paper, and keep them where you keep important papers.",
      "Look at the list of devices, and sign out those you don't know.",
    ],
  },
  {
    id: "phone",
    question: "Can someone move your phone number to another phone?",
    options: [
      { id: "locked", text: "No, I locked it with my phone company", isStrong: true },
      { id: "open", text: "I don't know, or I haven't locked it" },
    ],
    title: "Now lock your phone number",
    answer:
      "Thieves talk phone companies into moving a number to their own phone. Then your codes arrive there.",
    steps: [
      "Open the app of your phone company, or call it, and ask for a lock against moving your number. In the US, it has to offer one for free.",
      "Set a PIN for your account there that you use nowhere else.",
      "Does your phone suddenly have no signal? Call the company from another phone right away.",
      "Never read a code to someone who calls you, even if they say they are from the company.",
    ],
  },
  {
    id: "passwords",
    question: "Do you use the same password twice?",
    options: [
      { id: "own", text: "No, each account has its own", isStrong: true },
      { id: "same", text: "Yes, or almost the same" },
    ],
    title: "Now give each account its own password",
    answer:
      "When one website is broken into, thieves try the same password everywhere else within hours.",
    steps: [
      "Use a password manager, such as the one in your phone, Bitwarden or KeePassXC. It makes long passwords and remembers them.",
      "Begin with your email, your bank and your exchanges. The rest can wait.",
      "Protect the manager itself with a long sentence that only you know.",
      "Don't keep your recovery phrase in it. That belongs on paper.",
    ],
  },
  {
    id: "exchange",
    question: "How do you sign in to your exchange?",
    options: [
      {
        id: "strong",
        text: "With a passkey, a security key or an app that shows codes",
        isStrong: true,
      },
      { id: "weak", text: "With a code by text message or email, or only a password" },
      { id: "none", text: "I have no account at an exchange", isStrong: true },
    ],
    title: "Now your exchange",
    answer: "This is where the money is. A code by text message can be caught on the way.",
    steps: [
      "Turn on a passkey or an app that shows codes in the security settings, and take out text messages.",
      "Turn on the list of allowed addresses. Then coins can only go to addresses you added earlier.",
      "Set the word that has to be in every real email from the exchange, if it offers that.",
      "Delete old keys for other programs, often called API keys, and sign out old devices.",
      "Turn on a message for each sign-in and each payment.",
    ],
  },
];

/** The first door that isn't locked well, how many are, and whether all questions are answered. */
export function nextDoor(answers: Record<string, string | undefined>) {
  const isStrong = (door: Door) =>
    door.options.some((o) => o.isStrong && o.id === answers[door.id]);
  const open = DOORS.find((door) => answers[door.id] && !isStrong(door));
  return {
    open,
    strong: DOORS.filter(isStrong).length,
    isDone: DOORS.every((door) => answers[door.id]),
  };
}

export const doorTexts = DOORS.flatMap((door) => [
  ...[door.question, door.title, door.answer, ...door.steps],
  ...door.options.map((o) => o.text),
]);
