/**
 * Well-known wallets anyone can look at. Only those whose owner said themselves that it is theirs,
 * so never what somebody else worked out, and never a private person who didn't make it public.
 */
export interface FamousOwner {
  id: string;
  name: string;
  /** Who it is, and which of its wallets these are. */
  what: string;
  /** Where the owner says so. */
  source: string;
  bitcoin?: string[];
  ethereum?: string[];
  arbitrum?: string[];
}

export const FAMOUS: FamousOwner[] = [
  {
    id: "el-salvador",
    name: "El Salvador",
    what: "The country's Bitcoin reserve, published by its Bitcoin Office.",
    source: "https://bitcoin.gob.sv/wallet/ONBTC",
    bitcoin: [
      "32ixEdVJWo3kmvJGMTZq5jAQVZZeuwnqzo",
      "3Fh6QjPzfu2LWYxVYqRZ45QPTja1PrFmNC",
      "38BSq1sUaGFxDVdqhCraRMg1Kgh4wpTbfG",
      "3KzeoYiSFaRxPktmdoehuXRNmE1hZQM2Cp",
      "3DrHiHzfAKnne3zn8pqJdxJQhRFtW1jnMG",
      "33heTZ5DNKVeCDrknBvZnk95f7rzVYC6X4",
      "38czTLv6ufGFjqLgiRdaQpDduErqszgfDX",
      "32N6ugHCwxQ7esqSY6dwmanDx2onLHCdyp",
      "3McfTktodPWHwigfg7e9pQti4wXYKP47LW",
      "37jS98twXbuDHMVDvZCEaAyqBngD2XmKTr",
      "3544w8kqR1SFKwysmidDz4LHrLJv58rP4o",
      "39bEbJWGAYjpRvoJfDUEY4cQaFtJgDgdvH",
      "38PKBmzVrmuiGnSMzSsLGXUXP61LCf1t9T",
      "3Ky5QojgyfdfaQ7hoPQfio4BCLtavsPqsB",
      "3QhNpAuMJjN6WJNWmHuZQHyBcTxrrWpS5g",
      "3ExoWb4ZwU5F8rRHGfQdeqLtK2AgP4jjwt",
      "3QUddmvT36K4edS9AsKGHydygM8MavXSbc",
      "3ARCzX8kjALXjfnAhEbyfqXLiRUpNJJfa3",
      "3KXKHH5hhiYkx9nfJdUxZL3ivrVSnQNfKz",
      "359jBt2XuTdgk6YEz1WwhwMwrzTd7Qb3Gw",
    ],
  },
  {
    id: "tether",
    name: "Tether",
    what: "The company behind the dollar coin USDT. This is its main Bitcoin wallet.",
    source:
      "https://www.thestreet.com/crypto/markets/tether-ceo-faces-pressure-to-reveal-bitcoin-wallet-address",
    bitcoin: ["bc1qjasf9z3h7w3jspkhtgatgpyvvzgpa2wwd2lr0eh5tx44reyn2k7sfc27a4"],
  },
  {
    id: "binance",
    name: "Binance",
    what: "The largest exchange. These are big wallets it published, mostly with its customers' coins.",
    source:
      "https://www.binance.com/en/blog/community/our-commitment-to-transparency-2895840147147652626",
    bitcoin: [
      "34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo",
      "3LYJfcfHPXYJreMsASk2jkn69LWEYKzexb",
      "3M219KR5vEneNb47ewrPfWyb5jQ2DjxRP6",
    ],
    ethereum: [
      "0xbe0eb53f46cd790cd13851d5eff43d12404d33e8",
      "0xf977814e90da44bfa03b6295a0616a897441acec",
      "0x5a52e96bacdabb82fd05763e25335261b270efcb",
      "0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d503",
    ],
  },
  {
    id: "bitfinex",
    name: "Bitfinex",
    what: "An exchange. These are the wallets where it stores coins, mostly its customers'.",
    source: "https://github.com/bitfinexcom/pub/blob/main/wallets.txt",
    bitcoin: [
      "bc1qgdjqv0av3q56jvd82tkdjpy7gdp9ut8tlqmgrpmv24sq90ecnvqqjwvw97",
      "3JZq4atUahhuA9rLhXLMhhTo133J9rF97j",
    ],
    ethereum: [
      "0x742d35cc6634c0532925a3b844bc454e4438f44e",
      "0xc61b9bb3a7a0767e3179713f3a5c7a9aedce193c",
    ],
  },
  {
    id: "crypto-com",
    name: "Crypto.com",
    what: "An exchange. These are the wallets where it stores coins, mostly its customers'.",
    source: "https://crypto.com/us/company-news/transparency-first",
    // It named more, which are empty by now.
    bitcoin: [
      "bc1qr4dl5wa7kl8yu792dceg9z5knl2gkn220lk7a9",
      "bc1qpy4jwethqenp4r7hqls660wy8287vw0my32lmy",
    ],
    ethereum: [
      "0xcffad3200574698b78f32232aa9d63eabd290703",
      "0x72a53cdbbcc1b9efa39c834a540550e23463aacb",
    ],
  },
  {
    id: "uniswap",
    name: "Uniswap",
    what: "The treasury of the largest place to swap coins on Ethereum. Holders of UNI vote on it.",
    source:
      "https://github.com/uniswapfoundation/governance-processes/blob/main/TREASURY_ADDRESSES.md",
    ethereum: ["0x1a9c8182c09f50c8318d769245bea52c32be35bc"],
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    what: "The treasury of a network on top of Ethereum. Holders of ARB vote on it.",
    source: "https://docs.arbitrum.foundation/deployment-addresses",
    arbitrum: [
      "0xf3fc178157fb3c87548baa86f9d24ba38e649b58",
      "0xbfc1feca8b09a5c5d3effe7429ebe24b9c09ef58",
    ],
  },
  {
    id: "lido",
    name: "Lido",
    what: "The treasury of the largest staking service. Holders of LDO vote on it.",
    source: "https://docs.lido.fi/deployed-contracts",
    ethereum: ["0x3e40d73eb977dc6a537af587d48316fee66e9c8c"],
  },
  {
    id: "ens-dao",
    name: "ENS DAO",
    what: "The treasury of the service behind names such as vitalik.eth. Holders of ENS vote on it.",
    source: "https://basics.ensdao.org/ens-dao-contracts",
    ethereum: ["0xfe89cc7abb2c4183683ab71653c4cdc9b02d44b7"],
  },
  {
    id: "vitalik-buterin",
    name: "Vitalik Buterin",
    what: "A founder of Ethereum. This is the public wallet, called vitalik.eth.",
    source: "https://app.ens.domains/vitalik.eth",
    ethereum: ["0xd8da6bf26964af9d7eed9e03e53415d37aa96045"],
  },
];

export const famousOwner = (id: string) => FAMOUS.find((o) => o.id === id);

/** The smallest move that counts as big, and what else someone can choose to hear about. */
export const FOLLOW_FROM = [1_000_000, 10_000_000, 100_000_000];
export const BIG_USD = FOLLOW_FROM[0];

export interface FamousMove {
  contract: string;
  symbol: string;
  /** Both are below zero when it left. */
  amount: number;
  valueUsd: number;
  createdAt: string;
}

/** One on the page with the moves of all of them together. */
export interface LatestMove extends FamousMove {
  id: string;
  famousId: string;
}
export const MAX_LATEST = 100;
export const movesPath = (from: number) => `/api/famous/moves?from=${from}`;

export interface FamousCoin {
  contract: string;
  symbol: string;
  name: string;
  amount: number;
  valueUsd: number;
}

export interface FamousSummary {
  id: string;
  totalUsd: number;
  /** The largest first. */
  coins: FamousCoin[];
  lastMove: FamousMove | null;
}

export interface FamousDetails extends FamousSummary {
  /** The newest first. */
  moves: FamousMove[];
  readAt: string;
}
