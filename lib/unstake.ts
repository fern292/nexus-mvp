export const UNSTAKE = "/market/unstake";
/** The last day someone looked up these waits. */
export const WAITS_CHECKED = "2026-12-31";

export interface Unstaking {
  id: string;
  /** A name, which is the same in every language. */
  name: string;
  tone: "good" | "careful";
  /** In English, which is also the key of each translation. */
  wait: string;
  text: string;
  source: string;
}

export const UNSTAKING: Unstaking[] = [
  {
    id: "eth",
    name: "Ethereum (ETH)",
    tone: "careful",
    wait: "From a few days to several weeks",
    text: "Everyone who wants out waits in one line. At the end of December 2026 it took about four weeks, and it was only a few days in some months before.",
    source: "https://www.validatorqueue.com/",
  },
  {
    id: "sol",
    name: "Solana (SOL)",
    tone: "good",
    wait: "One to three days",
    text: "It ends with the current round of the network. After that, you have to withdraw it in your wallet.",
    source: "https://solana.com/staking",
  },
  {
    id: "ada",
    name: "Cardano (ADA)",
    tone: "good",
    wait: "No wait at all",
    text: "Your coins never leave your wallet, and you can send them at any time.",
    source: "https://cardano.org/stake-pool-delegation/",
  },
  {
    id: "dot",
    name: "Polkadot (DOT)",
    tone: "good",
    wait: "About two days",
    text: "It was 28 days until July 2026, and many guides still say so. After the wait, you have to withdraw it in your wallet.",
    source: "https://polkadot.cloud/blog/en/polkadot-staking-overhaul-three-referenda-2026",
  },
  {
    id: "atom",
    name: "Cosmos (ATOM)",
    tone: "careful",
    wait: "21 days",
    text: "You earn nothing during that time, and can't sell either.",
    source: "https://docs.cosmos.network/hub/latest/delegators/delegator-faq",
  },
  {
    id: "avax",
    name: "Avalanche (AVAX)",
    tone: "careful",
    wait: "Until the day you chose",
    text: "You pick the end when you start, between two weeks and a year. There is no way out before.",
    source: "https://build.avax.network/docs/primary-network/validate/how-to-stake",
  },
  {
    id: "bnb",
    name: "BNB",
    tone: "careful",
    wait: "7 days",
    text: "After the wait, you have to collect it yourself.",
    source: "https://docs.bnbchain.org/bnb-smart-chain/staking/user-guide/",
  },
  {
    id: "trx",
    name: "TRON (TRX)",
    tone: "careful",
    wait: "14 days",
    text: "After the wait, you have to withdraw it in your wallet.",
    source: "https://developers.tron.network/docs/staking-on-tron-network",
  },
  {
    id: "near",
    name: "NEAR",
    tone: "good",
    wait: "Two to three days",
    text: "After the wait, you have to withdraw it in your wallet.",
    source: "https://docs.near.org/protocol/tutorials/staking-tokens",
  },
  {
    id: "sui",
    name: "Sui (SUI)",
    tone: "good",
    wait: "About a day",
    text: "It ends with the current round of the network, which takes about a day.",
    source: "https://docs.sui.io/develop/sui-architecture/tokenomics-overview",
  },
];

export const UNSTAKE_RULES: string[] = [
  "While you wait, the price can fall, and you can't sell. Only stake what you won't need during that time.",
  "At an exchange, its own rules count. Some let you out at once, and others make you wait as long as the network does.",
  "Coins such as stETH stand for staked ones, and you can sell them right away. In a panic, you may get a little less than they are worth.",
  "Is a website asking for a fee or a tax before it gives your staked coins back? Then it is a scam, and they are most likely gone.",
];
