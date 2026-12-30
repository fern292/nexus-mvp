export const WORD_LIST = "/guides/crypto-words";

/** The words the list explains. The id is also where on the page it is. */
export const WORD_IDS = [
  "market-cap",
  "volume",
  "circulating-supply",
  "maximum-supply",
  "fully-diluted-value",
  "highest-ever",
  "blockchain",
  "network",
  "network-fee",
  "exchange",
  "recovery-phrase",
  "cold-wallet",
  "smart-contract",
  "contract-address",
  "permission",
  "stablecoin",
  "staking",
  "mining",
  "halving",
  "altcoin",
  "meme-coin",
  "airdrop",
  "swap",
  "defi",
  "nft",
  "bull-market",
  "whale",
  "hodl",
] as const;
export type WordId = (typeof WORD_IDS)[number];

/** Labels of Folioheron that are such a word themselves, so that they can lead to it. */
export const LABEL_WORDS: Record<string, WordId> = {
  "Market cap": "market-cap",
  "24h volume": "volume",
  "Circulating supply": "circulating-supply",
  "Maximum supply": "maximum-supply",
  "Fully diluted value": "fully-diluted-value",
  "Highest ever": "highest-ever",
};
