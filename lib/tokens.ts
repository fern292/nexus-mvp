/**
 * How ETH is stored in Asset.contract, since it has no contract of its own. Coins of other
 * chains, which can only be typed in by hand, are stored under their price id (see COINS).
 */
export const NATIVE = "native";

export interface Token {
  contract: string;
  symbol: string;
  name: string;
  decimals: number;
}

export const ETH: Token = { contract: NATIVE, symbol: "ETH", name: "Ethereum", decimals: 18 };

const t = (contract: string, symbol: string, name: string, decimals = 18): Token => ({
  contract,
  symbol,
  name,
  decimals,
});

/**
 * Ethereum mainnet tokens that are checked for every wallet without any API key.
 * Set ALCHEMY_API_KEY to find every other token a wallet holds as well.
 */
export const KNOWN_TOKENS: Token[] = [
  t("0xf629cbd94d3791c9250152bd8dfbdf380e2a3b9c", "ENJ", "Enjin Coin"),
  t("0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", "USDC", "USD Coin", 6),
  t("0xdac17f958d2ee523a2206206994597c13d831ec7", "USDT", "Tether", 6),
  t("0x6b175474e89094c44da98b954eedeac495271d0f", "DAI", "Dai"),
  t("0x6c3ea9036406852006290770bedfcaba0e23a0e8", "PYUSD", "PayPal USD", 6),
  t("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2", "WETH", "Wrapped Ether"),
  t("0xae7ab96520de3a18e5e111b5eaab095312d7fe84", "stETH", "Lido Staked Ether"),
  t("0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0", "wstETH", "Wrapped stETH"),
  t("0xae78736cd615f374d3085123a210448e74fc6393", "rETH", "Rocket Pool ETH"),
  t("0xbe9895146f7af43049ca1c1ae358b0541ea49704", "cbETH", "Coinbase Staked ETH"),
  t("0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", "WBTC", "Wrapped Bitcoin", 8),
  t("0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf", "cbBTC", "Coinbase Wrapped BTC", 8),
  t("0x514910771af9ca656af840dff83e8264ecf986ca", "LINK", "Chainlink"),
  t("0x1f9840a85d5af5bf1d1762f925bdaddc4201f984", "UNI", "Uniswap"),
  t("0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9", "AAVE", "Aave"),
  t("0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2", "MKR", "Maker"),
  t("0x5a98fcbea516cf06857215779fd812ca3bef1b32", "LDO", "Lido DAO"),
  t("0xc00e94cb662c3520282e6f5717214004a7f26888", "COMP", "Compound"),
  t("0xd533a949740bb3306d119cc777fa900ba034cd52", "CRV", "Curve DAO"),
  t("0xc011a73ee8576fb46f5e1c5751ca3b9fe0af2a6f", "SNX", "Synthetix"),
  t("0x6b3595068778dd592e39a122f4f5a5cf09c90fe2", "SUSHI", "Sushi"),
  t("0x0bc529c00c6401aef6d220be8c6ea1667f6ad93e", "YFI", "yearn.finance"),
  t("0xba100000625a3754423978a60c9317c58a424e3d", "BAL", "Balancer"),
  t("0x111111111117dc0aa78b770fa6a738034120c302", "1INCH", "1inch"),
  t("0x808507121b80c02388fad14726482e061b8da827", "PENDLE", "Pendle"),
  t("0x57e114b691db790c35207b2e685d4a43181e6061", "ENA", "Ethena"),
  t("0xfe0c30065b384f05761f15d0cc899d4f9f9cc0eb", "ETHFI", "ether.fi"),
  t("0xfaba6f8e4a5e8ab82f62fe7c39859fa577269be3", "ONDO", "Ondo"),
  t("0x6810e776880c02933d47db1b9fc05908e5386b96", "GNO", "Gnosis"),
  t("0xc944e90c64b2c07662a292be6244bdf05cda44a7", "GRT", "The Graph"),
  t("0xc18360217d8f7ab5e7c516566761ea12ce7f9d72", "ENS", "Ethereum Name Service"),
  t("0x0d8775f648430679a709e98d2b0cb6250d2887ef", "BAT", "Basic Attention Token"),
  t("0x6de037ef9ad2725eb40118bb1702ebb27e4aeb24", "RNDR", "Render"),
  t("0xaea46a60368a7bd060eec7df8cba43b7ef41ad85", "FET", "Fetch.ai"),
  t("0x163f8c2467924be0ae7b5347228cabf260318753", "WLD", "Worldcoin"),
  t("0x455e53cbb86018ac2b8092fdcd39d8444affc3f6", "POL", "Polygon"),
  t("0xb50721bcf8d664c30412cfbc6cf7a15145234ad1", "ARB", "Arbitrum"),
  t("0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce", "SHIB", "Shiba Inu"),
  t("0x6982508145454ce325ddbe47a25d4ec3d2311933", "PEPE", "Pepe"),
  t("0x4d224452801aced8b2f0aebe155379bb5d594381", "APE", "ApeCoin"),
  t("0xf57e7e7c23978c3caec3c3548e3d615c346e79ff", "IMX", "Immutable"),
  t("0x3845badade8e6dff049820680d1f14bd3903a5d0", "SAND", "The Sandbox"),
  t("0x0f5d2fb29fb7d3cfee444a200298f468908cc942", "MANA", "Decentraland"),
  t("0xbb0e17ef65f82ab018d8edd776e8dd940327b28b", "AXS", "Axie Infinity"),
  t("0x5283d291dbcf85356a21ba090e6db59121208b44", "BLUR", "Blur"),
  t("0x2b591e99afe9f32eaa6214f7b7629768c40eeb39", "HEX", "HEX", 8),
];

/** Starts the key of a coin that is stored under its price id. */
export const COIN_PREFIX = "coingecko:";

const coin = (id: string, symbol: string, name: string, decimals: number): Token =>
  t(`${COIN_PREFIX}${id}`, symbol, name, decimals);

/** Well-known coins that don't live on Ethereum. Folioheron can price them, but not read a balance. */
export const COINS: Token[] = [
  coin("bitcoin", "BTC", "Bitcoin", 8),
  coin("solana", "SOL", "Solana", 9),
  coin("ripple", "XRP", "XRP", 6),
  coin("binancecoin", "BNB", "BNB", 8),
  coin("dogecoin", "DOGE", "Dogecoin", 8),
  coin("cardano", "ADA", "Cardano", 6),
  coin("tron", "TRX", "TRON", 6),
  coin("avalanche-2", "AVAX", "Avalanche", 18),
  coin("polkadot", "DOT", "Polkadot", 10),
  coin("litecoin", "LTC", "Litecoin", 8),
  coin("bitcoin-cash", "BCH", "Bitcoin Cash", 8),
  coin("stellar", "XLM", "Stellar", 7),
  coin("sui", "SUI", "Sui", 9),
  coin("near", "NEAR", "NEAR Protocol", 24),
  coin("cosmos", "ATOM", "Cosmos Hub", 6),
  coin("hedera-hashgraph", "HBAR", "Hedera", 8),
  coin("monero", "XMR", "Monero", 12),
  coin("ethereum-classic", "ETC", "Ethereum Classic", 18),
  coin("hyperliquid", "HYPE", "Hyperliquid", 8),
  coin("algorand", "ALGO", "Algorand", 6),
  coin("aptos", "APT", "Aptos", 8),
];

const BUILT_IN = new Set([ETH, ...KNOWN_TOKENS, ...COINS].map((token) => token.contract));

/**
 * Where a token's logo is. The tokens above come with theirs, in public/tokens; add one there with
 * each new token. Any other is asked for by its coin id or contract address, and may not have one.
 */
export function logoPath(contract: string, coinId?: string | null): string {
  if (BUILT_IN.has(contract)) return `/tokens/${contract.replace(":", "-")}.webp`;
  const id = coinId ?? (contract.startsWith(COIN_PREFIX) ? contract.slice(COIN_PREFIX.length) : "");
  return id
    ? `/api/market/logos/${encodeURIComponent(id)}`
    : `/api/logos/${encodeURIComponent(contract)}`;
}
