/** The kinds of coins to choose from, by CoinGecko's name for them. A coin can be of several. */
export const CATEGORIES = [
  { id: "stablecoins", label: "Stablecoins" },
  { id: "layer-1", label: "Layer 1 networks" },
  { id: "layer-2", label: "Layer 2 networks" },
  { id: "decentralized-finance-defi", label: "DeFi" },
  { id: "artificial-intelligence", label: "AI" },
  { id: "meme-token", label: "Meme coins" },
  { id: "gaming", label: "Gaming" },
  { id: "real-world-assets-rwa", label: "Real-world assets" },
  { id: "exchange-based-tokens", label: "Exchange coins" },
  { id: "privacy-coins", label: "Privacy coins" },
  { id: "depin", label: "DePIN" },
  { id: "non-fungible-tokens-nft", label: "NFTs" },
] as const;

/** Those meant to be worth a dollar. Kept like the others, for a page of their own. */
export const DOLLAR_COINS = "usd-stablecoin";
export const KEPT_CATEGORIES: string[] = [...CATEGORIES.map((c) => c.id), DOLLAR_COINS];

export const categoryLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label;
