export const BACKUP_TEST = "/market/test-my-backup";

/** The last day someone read what these makers say about it. */
export const BACKUPS_CHECKED = "2026-12-31";

export interface BackupWay {
  id: string;
  /** In English, which is also the key of each translation. */
  text: string;
  steps: string[];
  /** Where the maker explains it. */
  page?: { name: string; url: string };
}

/** How to try out a backup without giving the words to anyone. */
export const WAYS: BackupWay[] = [
  {
    id: "ledger",
    text: "A Ledger",
    steps: [
      "On your computer or phone, open Ledger Wallet, go to My Ledger and install the app “Recovery Check” on the device.",
      "Open that app on the device itself, and enter your words there with its own buttons or screen.",
      "It should say that the phrase is correct. Then you can remove the app again.",
    ],
    page: { name: "Ledger", url: "https://support.ledger.com/article/360007223753-zd" },
  },
  {
    id: "trezor",
    text: "A Trezor",
    steps: [
      "Open Trezor Suite, go to the settings of your device, and choose “Check backup”.",
      "Follow what the device shows. On newer ones you enter the words on the device itself. The Model One asks for them on the computer in a mixed-up order, so use only the real Trezor Suite.",
      "The device tells you whether they match. Nothing on it is changed.",
    ],
    page: {
      name: "Trezor",
      url: "https://trezor.io/support/troubleshooting/trezor-suite-issues/troubleshoot-wallet-backup-and-recovery-problems",
    },
  },
  {
    id: "bitbox",
    text: "A BitBox",
    steps: [
      "With a memory card: put it into the BitBox, open the BitBoxApp, go to Manage device and Manage backups, and choose “Check backup”.",
      "With words on paper: choose “Show recovery words” there, and compare every word on the device with your paper. Do it alone, away from cameras.",
    ],
    page: {
      name: "BitBox",
      url: "https://support.bitbox.swiss/microsd-karte/bitbox02-microsd-backup-ueberpruefen",
    },
  },
  {
    id: "app",
    text: "An app on my phone or computer, such as MetaMask or Phantom",
    steps: [
      "Best is to test it while there is little in the wallet. Write down the first and last six characters of your address.",
      "Take a second phone or computer of your own that you trust. Install the same app from the link on the maker's website.",
      "Choose there to use an existing wallet, and type the words from your paper, not from the first device.",
      "If the same address shows up, your backup works. Then remove the wallet from the second device again.",
      "Without a second device, compare the paper with the words the app shows in its settings, letter by letter. Don't remove the wallet to try it out.",
    ],
  },
  {
    id: "cards",
    text: "Cards or an app without words, such as Tangem or Zengo",
    steps: [
      "With cards: hold each of them to your phone, one after the other. Every one should open the same wallet.",
      "Keep them in different places, so that a fire or a thief can't take all of them.",
      "With an app: look in its settings whether each part of the backup is set up, and whether you still get into the email it uses.",
    ],
  },
  {
    id: "exchange",
    text: "I have my coins at an exchange",
    steps: [
      "There are no words for that. What you need is your password and the second step of the login.",
      "Look for the backup codes for the second step in the security settings, and keep them on paper. Without them, a lost phone can lock you out for weeks.",
      "Make sure that you still get into the email address the account belongs to.",
    ],
  },
];

/** True for every one of them. */
export const BACKUP_RULES: string[] = [
  "Never type the words into a website, a form or a chat. There is no website that can check them for you.",
  "No photo, no scan, no printer and no cloud. Only paper or metal.",
  "If one word is missing or can't be read, make a new wallet while the old one still works, and send everything there.",
  "Keep a second copy in another place, and test again once a year, or after moving house.",
  "With an extra password on top of the words, write that down as well, but keep it somewhere else. Without it, the words open another, empty wallet.",
];
