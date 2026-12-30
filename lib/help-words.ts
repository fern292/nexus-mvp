/**
 * What someone new will see in Folioheron. Those with an id are also in the list of crypto words, and
 * the others only mean something here.
 */
export const HELP_WORDS: Array<{ id?: string; word: string; means: string }> = [
  {
    id: "token",
    word: "Coin or token",
    means:
      "Digital money, such as Bitcoin or Ethereum. Its price changes all day, like the price of a stock.",
  },
  {
    id: "wallet",
    word: "Wallet",
    means:
      "An app that keeps your coins, a bit like a bank account. Only you hold the key to it. MetaMask is a well-known one.",
  },
  {
    id: "wallet-address",
    word: "Wallet address",
    means:
      "The long code that starts with 0x. It's like an account number: others can use it to send you coins or see what you have, but not to take anything.",
  },
  {
    word: "Connect",
    means: "Letting Folioheron know which wallet is yours, so it can show what's in it.",
  },
  {
    id: "sign",
    word: "Sign",
    means:
      "Pressing a button in your wallet to prove it's yours. Folioheron uses this in place of a password. It's free and moves no money.",
  },
  {
    word: "Portfolio",
    means: "Your list of coins, with what they're worth together.",
  },
  {
    word: "Sync",
    means: "Folioheron looks in your wallet again and updates your list.",
  },
  {
    word: "Alert",
    means: "A message from Folioheron when a coin reaches a price you chose.",
  },
];
