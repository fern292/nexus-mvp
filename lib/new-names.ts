export const NEW_NAMES = "/market/new-names";
/** The last day someone went through the list and its sources. */
export const NAMES_CHECKED = "2026-12-31";

/**
 * What is left to do for someone with the old coin:
 * nothing, as only the name changed; swap it, which still works; ask first, as it may have ended
 * or stopped; or nothing any more, as it is too late.
 */
export type SwapState = "none" | "open" | "ask" | "closed";

export interface NewName {
  id: string;
  /** Symbol and name of each. */
  before: [string, string];
  after: [string, string];
  /** How many new coins there are for how many old ones. */
  rate: [number, number];
  year: number;
  state: SwapState;
  /** In English, which is also the key of each translation. */
  text: string;
  /** Where the project itself, or for Toncoin an exchange, explains it. */
  source: string;
}

/** Every line was checked with its source. The latest change comes first. */
export const NAMES: NewName[] = [
  {
    id: "ton",
    before: ["TON", "Toncoin"],
    after: ["GRAM", "Gram"],
    rate: [1, 1],
    year: 2026,
    state: "none",
    text: "Only the name changed. Your coins and your address are the same. There is nothing to swap or claim, so whoever asks you to is a scammer.",
    source: "https://www.binance.com/en/academy/articles/what-is-the-ton-to-gram-rebrand",
  },
  {
    id: "om",
    before: ["OM", "MANTRA"],
    after: ["MANTRA", "MANTRA"],
    rate: [1, 4],
    year: 2026,
    state: "closed",
    text: "On MANTRA's own network and at exchanges it happened by itself. Each coin became four, worth a quarter each. The old coin on Ethereum could only be moved until January 15, 2026.",
    source:
      "https://mantrachain.io/resources/announcements/mantra-chain-coin-upgrade-timeline-and-key-details",
  },
  {
    id: "eos",
    before: ["EOS", "EOS"],
    after: ["A", "Vaulta"],
    rate: [1, 1],
    year: 2025,
    state: "open",
    text: "Many exchanges swapped it for you. In your own wallet you do it yourself, on Vaulta's page. There is no last day.",
    source: "https://www.vaulta.com/resources",
  },
  {
    id: "ftm",
    before: ["FTM", "Fantom"],
    after: ["S", "Sonic"],
    rate: [1, 1],
    year: 2024,
    state: "ask",
    text: "The old Fantom network was switched off on June 30, 2026, and coins still on it can't be swapped any more. FTM on Ethereum still can.",
    source:
      "https://soniclabs.com/blog/sonics-successful-network-migration-what-this-means-for-fantom-opera",
  },
  {
    id: "matic",
    before: ["MATIC", "Polygon"],
    after: ["POL", "Polygon"],
    rate: [1, 1],
    year: 2024,
    state: "open",
    text: "On the Polygon network it happened by itself. MATIC on Ethereum you swap yourself, on Polygon's page. There is no last day so far.",
    source: "https://docs.polygon.technology/pos/concepts/tokens/matic-to-pol",
  },
  {
    id: "mkr",
    before: ["MKR", "Maker"],
    after: ["SKY", "Sky"],
    rate: [1, 24000],
    year: 2024,
    state: "open",
    text: "You swap it yourself, and waiting costs you: since September 2025 a part is kept back, and it grows by one percentage point every three months. In the autumn of 2026 it was 5%.",
    source: "https://sky.money",
  },
  {
    id: "dai",
    before: ["DAI", "Dai"],
    after: ["USDS", "Sky Dollar"],
    rate: [1, 1],
    year: 2024,
    state: "open",
    text: "You don't have to. Both are stablecoins at about $1, and DAI goes on. Some exchanges, such as Binance, only have the new one.",
    source: "https://sky.money",
  },
  {
    id: "agix",
    before: ["AGIX", "SingularityNET"],
    after: ["FET", "Artificial Superintelligence Alliance"],
    rate: [1, 0.43335],
    year: 2024,
    state: "ask",
    text: "Swapping was stopped in September 2026 after a theft from the swap itself. Wait until the project says that it works again, and don't use any other page for it.",
    source: "https://docs.superintelligence.io/artificial-superintelligence-alliance",
  },
  {
    id: "klay",
    before: ["KLAY", "Klaytn"],
    after: ["KAIA", "Kaia"],
    rate: [1, 1],
    year: 2024,
    state: "none",
    text: "It happened by itself, and your wallet still works. You may only have to change the name of the network in it.",
    source: "https://docs.kaia.io/misc/kaia-transition/faq-chain-transition",
  },
  {
    id: "gal",
    before: ["GAL", "Galxe"],
    after: ["G", "Gravity"],
    rate: [1, 60],
    year: 2024,
    state: "ask",
    text: "In your own wallet you swap it yourself. The page for it was promised until July 2025, so ask Galxe whether it still works.",
    source: "https://blog.galxe.com/introducing-g-one-token-two-ecosystems-306fee047256",
  },
  {
    id: "rndr",
    before: ["RNDR", "Render"],
    after: ["RENDER", "Render"],
    rate: [1, 1],
    year: 2023,
    state: "open",
    text: "It moved from Ethereum to Solana, so you need a Solana wallet for the new one. You swap it yourself, and there is no last day.",
    source:
      "https://know.rendernetwork.com/general-render-network/rndr-to-render-what-you-need-to-know/render-network-upgrade-portal-faq",
  },
  {
    id: "enj",
    before: ["ENJ", "Enjin Coin"],
    after: ["ENJ", "Enjin Coin"],
    rate: [1, 1],
    year: 2023,
    state: "open",
    text: "The name stayed, but it moved from Ethereum to Enjin's own network. You swap it yourself, best in the Enjin wallet. Ask your exchange which of the two it takes before you send any.",
    source:
      "https://support.enjin.io/hc/en-gb/articles/15492796894737-How-to-migrate-ERC20-ENJ-EFI-tokens-to-Native-ENJ",
  },
  {
    id: "efi",
    before: ["EFI", "Efinity"],
    after: ["ENJ", "Enjin Coin"],
    rate: [4, 1],
    year: 2023,
    state: "open",
    text: "EFI on Ethereum you swap yourself, best in the Enjin wallet. On its own network it happened by itself.",
    source:
      "https://support.enjin.io/hc/en-gb/articles/15492796894737-How-to-migrate-ERC20-ENJ-EFI-tokens-to-Native-ENJ",
  },
  {
    id: "gnt",
    before: ["GNT", "Golem"],
    after: ["GLM", "Golem"],
    rate: [1, 1],
    year: 2020,
    state: "open",
    text: "You swap it yourself, on Golem's page. There is no last day.",
    source: "https://docs.golem.network/docs/golem/migrate/guideline",
  },
  {
    id: "lend",
    before: ["LEND", "Aave"],
    after: ["AAVE", "Aave"],
    rate: [100, 1],
    year: 2020,
    state: "closed",
    text: "Swapping has ended. It was open for years, until those who run Aave voted to close it.",
    source: "https://app.aave.com/governance/v3/proposal/?proposalId=480",
  },
];

/** The changes that fit what was typed, by the old or the new name or symbol. */
export function findNames(query: string): NewName[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return NAMES.filter(({ before, after }) => {
    const text = [...before, ...after].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
