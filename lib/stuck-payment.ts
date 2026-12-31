import type { Case } from "@/lib/cases";
import { NETWORK_FEES } from "@/lib/fee-list";
import { TRANSACTION } from "@/lib/transaction";
import { WRONG_ADDRESS } from "@/lib/wrong-address";

export const STUCK_PAYMENT = "/market/stuck-payment";

export const STUCK_CASES: Case[] = [
  {
    id: "bitcoin",
    text: "I sent bitcoin from my own wallet, and it is still waiting",
    tone: "good",
    title: "Nothing is lost",
    answer:
      "The fee was too low for how busy the network is. The payment waits until it is its turn, or comes back to you.",
    steps: [
      "Wait for a quiet moment first. At night and in the weekend, cheap payments often go through.",
      "In a hurry? Look for “Speed up”, “Bump fee” or “Increase fee” next to the payment in your wallet. You pay more for the same payment, and it doesn't go out twice.",
      "To stop it, look for “Cancel” in the same place. That costs a fee too, and only works while it waits.",
      "Is there no such button? A payment that nobody takes is usually forgotten after about two weeks, and the coins are free again.",
    ],
    link: { href: NETWORK_FEES, label: "What does it cost to send right now?" },
    sources: [
      { name: "Trezor", url: "https://trezor.io/support/a/my-transaction-is-still-pending" },
    ],
  },
  {
    id: "ethereum",
    text: "I sent on Ethereum, Base or a similar network, and it is still waiting",
    tone: "good",
    title: "Nothing is lost",
    answer:
      "Payments from one wallet go out one after the other. A single cheap one holds up all that come after it.",
    steps: [
      "Close the wallet and open it again. Sometimes it is only the wallet that is behind.",
      "Start with the oldest payment that waits, and choose “Speed up” to pay a higher fee for it.",
      "To stop it, choose “Cancel” instead. That costs a fee too, and only works while it waits.",
      "Don't send it again. The new one ends up behind the old one, and then both may go out.",
    ],
    link: { href: NETWORK_FEES, label: "What does it cost to send right now?" },
    sources: [
      {
        name: "MetaMask",
        url: "https://support.metamask.com/manage-crypto/transactions/how-to-speed-up-or-cancel-a-pending-transaction/",
      },
    ],
  },
  {
    id: "exchange",
    text: "I sent it from an exchange, which says it is being processed",
    tone: "careful",
    title: "It hasn't left the exchange yet",
    answer:
      "Only the exchange can do something. It often checks large amounts, new addresses and new accounts by hand.",
    steps: [
      "Look in your email and in the app. The exchange may be waiting for you to confirm something.",
      "Look at the status page of the exchange. It may have paused that coin or network for a while.",
      "Is there a link to the transaction? Then it has left, and you can look it up here.",
      "Still nothing after a day? Write to the support in the app, and never to a number from a search result.",
    ],
    link: { href: TRANSACTION, label: "What is this transaction?" },
  },
  {
    id: "arrived",
    text: "It went through, but my exchange doesn't show it",
    tone: "careful",
    title: "The exchange waits, or it was the wrong network",
    answer:
      "Exchanges wait until a payment has been confirmed a number of times. For some networks that takes an hour.",
    steps: [
      "Look the transaction up, and compare the address with the one your exchange gave you.",
      "Check that the exchange takes this coin on this network, and that the amount isn't below its minimum.",
      "Did the address come with a memo or tag that you left out? Tell the support, as it can usually still find the coins.",
      "Send the support the link to the transaction. It is the proof that you paid.",
    ],
    link: { href: WRONG_ADDRESS, label: "I sent coins to the wrong place" },
  },
  {
    id: "receive",
    text: "Someone says they paid me, but nothing arrived",
    tone: "careful",
    title: "Ask for the link to the transaction",
    answer: "Every payment can be looked up by anyone. A picture of a payment proves nothing.",
    steps: [
      "Look it up here. It shows whether it exists, how far it is, and which address it goes to.",
      "Compare that address with yours, and check that your wallet shows that coin and network.",
      "Hand nothing over before it is confirmed. Until then, the sender can still take it back.",
      "Does someone ask you for a fee before it can arrive? That is a scam. Receiving never costs anything.",
    ],
    link: { href: TRANSACTION, label: "What is this transaction?" },
  },
  {
    id: "failed",
    text: "My wallet says that it failed",
    tone: "good",
    title: "Your coins never left",
    answer:
      "The payment was turned down as a whole. On some networks, such as Ethereum, the fee is still gone.",
    steps: [
      "Look the transaction up, to be sure that it failed.",
      "Check that you have enough of the network's own coin for the fee, such as ETH or SOL.",
      "Was it a swap? The price may have moved too much. Try again with a smaller amount.",
      "Then simply send it again.",
    ],
    link: { href: TRANSACTION, label: "What is this transaction?" },
  },
];

export const STUCK_WARNING =
  "Websites and people who offer to free a payment for money, or ask for your recovery phrase, are scams.";
