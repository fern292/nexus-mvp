import { LENT, OWED } from "@/lib/earning";
import { COIN_PREFIX, COINS, ETH, KNOWN_TOKENS, NATIVE, type Token } from "@/lib/tokens";

/** A token as it exists on one network. */
export interface NetworkToken extends Token {
  /** Its contract there. `contract` is the key Folioheron keeps the coin under, wherever it is. */
  address: string;
  /** The service this coin is lent out on. The coin itself is still whose it was. */
  lentOn?: string;
}

export interface Network {
  id: number;
  name: string;
  /** What the price service calls it, and how keys of tokens that only exist there begin. */
  key: string;
  /** What Alchemy calls it. */
  alchemy: string;
  /**
   * What Alchemy calls it where it is about webhooks, such as "ETH_MAINNET". Null where Folioheron
   * looks for itself: Alchemy's free plan has five webhooks, and the networks above use them all.
   */
  webhook: string | null;
  /** The coin it runs on, which fees are paid in. It has no contract. */
  native: Token;
  /** The symbol of the token that stands for that coin where only tokens will do. */
  wrapped: string;
  /** Where the network also shows that coin as if it were a token. It is the same balance. */
  nativeAddress?: string;
  /** Nodes that anyone may ask. */
  rpcs: string[];
  /** Tokens that are checked for every wallet without any API key. */
  tokens: NetworkToken[];
  /** Whether Alchemy also lists the coins that contracts send. */
  hasInternal: boolean;
}

/**
 * A coin that its own makers, or the network's own bridge, brought over from Ethereum is the same
 * coin: 1 USDC on Base and 1 USDC on Ethereum add up to 2 USDC, with one price, cost and alert.
 */
const EXTRA: Token[] = [
  [NATIVE, "ETH", "Ethereum", 18] as const,
  ["0x58d97b57bb95320f9a05dc918aef65434969c2b2", "MORPHO", "Morpho", 18] as const,
  ["0x1abaea1f7c830bd89acc67ec4af516284b1bc33c", "EURC", "EURC", 6] as const,
  ["0xcd5fe23c85820f7b72d0926fc9b05b43e359b7ee", "weETH", "Wrapped eETH", 18] as const,
  ["0x40d16fc0246ad3160ccc09b8d0d3a2cd28ae6c2f", "GHO", "GHO", 18] as const,
  [`${COIN_PREFIX}aerodrome-finance`, "AERO", "Aerodrome Finance", 18] as const,
  [`${COIN_PREFIX}gmx`, "GMX", "GMX", 18] as const,
  [`${COIN_PREFIX}optimism`, "OP", "Optimism", 18] as const,
  [`${COIN_PREFIX}velodrome-finance`, "VELO", "Velodrome Finance", 18] as const,
  [`${COIN_PREFIX}wmatic`, "WPOL", "Wrapped POL", 18] as const,
  [`${COIN_PREFIX}wbnb`, "WBNB", "Wrapped BNB", 18] as const,
  [`${COIN_PREFIX}binance-bitcoin`, "BTCB", "Binance Bitcoin", 18] as const,
  ["0x152649ea73beab28c5b49b26eb48f7ead6d4c898", "CAKE", "PancakeSwap", 18] as const,
  ["0xc5f0f7b66764f6ec8c8dff7ba683102295e16409", "FDUSD", "First Digital USD", 18] as const,
  [`${COIN_PREFIX}wrapped-avax`, "WAVAX", "Wrapped AVAX", 18] as const,
  [`${COIN_PREFIX}benqi-liquid-staked-avax`, "sAVAX", "BENQI Staked AVAX", 18] as const,
  [`${COIN_PREFIX}bitcoin-avalanche-bridged-btc-b`, "BTC.b", "Bitcoin on Avalanche", 8] as const,
  [`${COIN_PREFIX}joe`, "JOE", "JOE", 18] as const,
].map(([contract, symbol, name, decimals]) => ({ contract, symbol, name, decimals }));
const BY_SYMBOL = new Map([...KNOWN_TOKENS, ...EXTRA].map((token) => [token.symbol, token]));

const on = (list: Record<string, string>): NetworkToken[] =>
  Object.entries(list).map(([symbol, address]) => ({ ...BY_SYMBOL.get(symbol)!, address }));

const owedKey = (network: string, address: string) =>
  network === "ethereum" ? address : `${network}:${address}`;

/** What a network's lending services give for coins that are lent out, and for loans. */
const lending = (network: string): NetworkToken[] => [
  ...Object.entries(LENT[network]).flatMap(([lentOn, coins]) =>
    on(coins).map((token) => ({ ...token, lentOn }))
  ),
  ...on(OWED[network]).map((token) => ({ ...token, contract: owedKey(network, token.address) })),
];

/** The coin that is owed, by the key of the token that counts the debt. */
const OWED_COINS = new Map(
  Object.entries(OWED).flatMap(([network, coins]) =>
    Object.entries(coins).map(([symbol, address]): [string, string] => [
      owedKey(network, address),
      BY_SYMBOL.get(symbol)!.contract,
    ])
  )
);

/** The coin someone has to give back, when that is what this key stands for. */
export const owedCoin = (contract: string): string | null => OWED_COINS.get(contract) ?? null;

export const ETHEREUM: Network = {
  id: 1,
  name: "Ethereum",
  key: "ethereum",
  alchemy: "eth-mainnet",
  webhook: "ETH_MAINNET",
  native: ETH,
  wrapped: "WETH",
  rpcs: ["https://ethereum-rpc.publicnode.com", "https://eth.llamarpc.com"],
  tokens: [
    ...KNOWN_TOKENS.map((token) => ({ ...token, address: token.contract })),
    ...lending("ethereum"),
  ],
  hasInternal: true,
};

const BASE: Network = {
  id: 8453,
  name: "Base",
  key: "base",
  alchemy: "base-mainnet",
  webhook: "BASE_MAINNET",
  native: ETH,
  wrapped: "WETH",
  rpcs: ["https://mainnet.base.org", "https://base-rpc.publicnode.com"],
  tokens: on({
    USDC: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913",
    USDT: "0xfde4c96c8593536e31f229ea8f37b2ada2699bb2",
    DAI: "0x50c5725949a6f0c72e6c4a641f24049a917db0cb",
    EURC: "0x60a3e35cc302bfa44cb288bc5a4f316fdb1adb42",
    WETH: "0x4200000000000000000000000000000000000006",
    wstETH: "0xc1cba3fcea344f92d9239c08c0568f6f2f0ee452",
    rETH: "0xb6fe221fe9eef5aba221c348ba20a1bf5e73624c",
    cbETH: "0x2ae3f1ec7f1f5012cfeab0185bfc7aa3cf0dec22",
    cbBTC: "0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf",
    AAVE: "0x63706e401c06ac8513145b7687a14804d17f814b",
    MORPHO: "0xbaa5cc21fd487b8fcc2f632f3f4e8d37262a0842",
    AERO: "0x940181a94a35a4569e4529a3cdfb74e38fd98631",
    weETH: "0x04c0599ae5a44757c0af6f9ec3b93da8976c150a",
  }).concat(lending("base")),
  hasInternal: true,
};

const ARBITRUM: Network = {
  id: 42161,
  name: "Arbitrum",
  key: "arbitrum",
  alchemy: "arb-mainnet",
  webhook: "ARB_MAINNET",
  native: ETH,
  wrapped: "WETH",
  rpcs: ["https://arb1.arbitrum.io/rpc", "https://arbitrum-one-rpc.publicnode.com"],
  tokens: on({
    USDC: "0xaf88d065e77c8cc2239327c5edb3a432268e5831",
    USDT: "0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9",
    DAI: "0xda10009cbd5d07dd0cecc66161fc93d7c9000da1",
    WETH: "0x82af49447d8a07e3bd95bd0d56f35241523fbab1",
    wstETH: "0x5979d7b546e38e414f7e9822514be443a4800529",
    rETH: "0xec70dcb4a1efa46b8f2d97c310c9c4790ba5ffa8",
    WBTC: "0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f",
    LINK: "0xf97f4df75117a78c1a5a0dbb814af92458539fb4",
    UNI: "0xfa7f8980b0f1e64a2062791cc3b0871572f1f7f0",
    AAVE: "0xba5ddd1f9d7f570dc94a51479a000e3bce967196",
    LDO: "0x13ad51ed4f1b7e9dc168d8a00cb3f4ddd85efa60",
    CRV: "0x11cdb42b0eb46d95f990bedd4695a6e3fa034978",
    ARB: "0x912ce59144191c1204e64559fe8253a0e49e6548",
    PENDLE: "0x0c880f6761f1af8d9aa9c466984b80dab9a8c9e8",
    GMX: "0xfc5a1a6eb076a2c7ad06ed22c90d7e710e35ad0a",
    weETH: "0x35751007a407ca6feffe80b3cb397736d2cf4dbe",
  }).concat(lending("arbitrum")),
  hasInternal: false,
};

const OPTIMISM: Network = {
  id: 10,
  name: "Optimism",
  key: "optimism",
  alchemy: "opt-mainnet",
  webhook: "OPT_MAINNET",
  native: ETH,
  wrapped: "WETH",
  rpcs: ["https://mainnet.optimism.io", "https://optimism-rpc.publicnode.com"],
  tokens: on({
    USDC: "0x0b2c639c533813f4aa9d7837caf62653d097ff85",
    USDT: "0x94b008aa00579c1307b0ef2c499ad98a8ce58e58",
    DAI: "0xda10009cbd5d07dd0cecc66161fc93d7c9000da1",
    WETH: "0x4200000000000000000000000000000000000006",
    wstETH: "0x1f32b1c2345538c0c6f582fcb022739c4a194ebb",
    rETH: "0x9bcef72be871e61ed4fbbc7630889bee758eb81d",
    cbETH: "0xaddb6a0412de1ba0f936dcaeb8aaa24578dcf3b2",
    weETH: "0x5a7facb970d094b6c7ff1df0ea68d99e6e73cbff",
    WBTC: "0x68f180fcce6836688e9084f035309e29bf0a2095",
    LINK: "0x350a791bfc2c21f9ed5d10980dad2e2638ffa7f6",
    UNI: "0x6fd9d7ad17242c41f7131d257212c54a0e816691",
    AAVE: "0x76fb31fb4af56892a25e32cfc43de717950c9278",
    LDO: "0xfdb794692724153d1488ccdbe0c56c252596735f",
    CRV: "0x0994206dfe8de6ec6920ff4d779b0d950605fb53",
    SNX: "0x8700daec35af8ff88c16bdf0418774cb3d7599b4",
    PENDLE: "0xbc7b1ff1c6989f006a1185318ed4e7b5796e66e1",
    WLD: "0xdc6ff44d5d932cbd77b52e5612ba0529dc6226f1",
    OP: "0x4200000000000000000000000000000000000042",
    VELO: "0x9560e827af36c94d2ac33a39bce1fe78631088db",
  }).concat(lending("optimism")),
  hasInternal: false,
};

const POLYGON: Network = {
  id: 137,
  name: "Polygon",
  key: "polygon",
  alchemy: "polygon-mainnet",
  webhook: "MATIC_MAINNET",
  native: BY_SYMBOL.get("POL")!,
  wrapped: "WPOL",
  nativeAddress: "0x0000000000000000000000000000000000001010",
  rpcs: ["https://polygon-bor-rpc.publicnode.com", "https://polygon.drpc.org"],
  tokens: on({
    USDC: "0x3c499c542cef5e3811e1192ce70d8cc03d5c3359",
    USDT: "0xc2132d05d31c914a87c6611c10748aeb04b58e8f",
    DAI: "0x8f3cf7ad23cd3cadbd9735aff958023239c6a063",
    WPOL: "0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270",
    WETH: "0x7ceb23fd6bc0add59e62ac25578270cff1b9f619",
    wstETH: "0x03b54a6e9a984069379fae1a4fc4dbae93b3bccd",
    WBTC: "0x1bfd67037b42cf73acf2047067bd4f2c47d9bfd6",
    LINK: "0x53e0bca35ec356bd5dddfebbd1fc0fd03fabad39",
    UNI: "0xb33eaad8d922b1083446dc23f610c2567fb5180f",
    AAVE: "0xd6df932a45c0f255f85145f286ea0b292b21c90b",
    LDO: "0xc3c7d422809852031b44ab29eec9f1eff2a58756",
    COMP: "0x8505b9d2254a7ae468c0e9dd10ccea3a837aef5c",
    CRV: "0x172370d5cd63279efa6d502dab29171933a610af",
    SUSHI: "0x0b3f868e0be5597d5db7feb59e1cadbb0fdda50a",
    BAL: "0x9a71012b13ca4d3d0cdc72a177df3ef03b0e76a3",
    GRT: "0x5fe2b58c013d7601147dcdd68c143a77499f5531",
    SAND: "0xbbba073c31bf03b8acf7c28ef0738decf3695683",
    MANA: "0xa1c57f48f0deb89f569dfbe6e2b7f46d33606fd4",
    APE: "0xb7b31a6bc18e48888545ce79e83e06003be70930",
  }).concat(lending("polygon")),
  hasInternal: true,
};

const coinNamed = (id: string) => COINS.find((c) => c.contract === `${COIN_PREFIX}${id}`)!;

/** Binance made its copies of other coins with 18 decimals, also of those that have 6 or 8. */
const withBinanceDecimals = (tokens: NetworkToken[]) => tokens.map((t) => ({ ...t, decimals: 18 }));

const BNB_CHAIN: Network = {
  id: 56,
  name: "BNB Chain",
  key: "bsc",
  alchemy: "bnb-mainnet",
  webhook: null,
  native: { ...coinNamed("binancecoin"), decimals: 18 },
  wrapped: "WBNB",
  rpcs: ["https://bsc-rpc.publicnode.com", "https://bsc-dataseed.bnbchain.org"],
  tokens: withBinanceDecimals(
    on({
      USDT: "0x55d398326f99059ff775485246999027b3197955",
      USDC: "0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d",
      DAI: "0x1af3f329e8be154074d8769d1ffa4ee058b1dbc3",
      FDUSD: "0xc5f0f7b66764f6ec8c8dff7ba683102295e16409",
      WBNB: "0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c",
      ETH: "0x2170ed0880ac9a755fd29b2688956bd959f933f8",
      wstETH: "0x26c5e01524d2e6280a48f2c50ff6de7e52e9611c",
      BTCB: "0x7130d2a12b9bcbfae4f2634d864a1ee1ce3ead9c",
      CAKE: "0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82",
      LINK: "0xf8a0bf9cf54bb92f17374d9e9a321e6a111a51bd",
      UNI: "0xbf5140a22578168fd562dccf235e5d43a02ce9b1",
      AAVE: "0xfb6115445bff7b52feb98650c87f44907e58f802",
    }).concat(lending("bsc"))
  ),
  hasInternal: false,
};

const AVALANCHE: Network = {
  id: 43114,
  name: "Avalanche",
  key: "avax",
  alchemy: "avax-mainnet",
  webhook: null,
  native: coinNamed("avalanche-2"),
  wrapped: "WAVAX",
  rpcs: ["https://avalanche-c-chain-rpc.publicnode.com", "https://api.avax.network/ext/bc/C/rpc"],
  tokens: on({
    USDC: "0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e",
    USDT: "0x9702230a8ea53601f5cd2dc00fdbc13d4df4a8c7",
    DAI: "0xd586e7f844cea2f87f50152665bcbc2c279d8d70",
    EURC: "0xc891eb4cbdeff6e073e859e987815ed1505c2acd",
    GHO: "0xfc421ad3c883bf9e7c4f42de845c4e4405799e73",
    WAVAX: "0xb31f66aa3c1e785363f0875a1b74e27b85fd66c7",
    sAVAX: "0x2b2c81e08f1af8835a78bb2a90ae924ace0ea4be",
    WETH: "0x49d5c2bdffac6ce2bfdb6640f4f80f226bc10bab",
    WBTC: "0x50b7545627a5162f82a992c33b87adc75187b218",
    "BTC.b": "0x152b9d0fdc40c096757f570a51e494bd4b943e50",
    LINK: "0x5947bb275c521040051d82396192181b413227a3",
    AAVE: "0x63a72806098bd3d9520cc43356dd78afe5d386d9",
    UNI: "0x8ebaf22b6f053dffeaf46f4dd9efa95d89ba8580",
    GMX: "0x62edc0692bd897d2295872a9ffcac5425011c661",
    JOE: "0x6e84a6216ea6dacc71ee8e6b0a5b7322eebc0fdd",
  }).concat(lending("avax")),
  hasInternal: false,
};

/** Every network a wallet is read on. An Ethereum address is the same account on all of them. */
export const NETWORKS: Network[] = [
  ETHEREUM,
  BASE,
  ARBITRUM,
  OPTIMISM,
  POLYGON,
  BNB_CHAIN,
  AVALANCHE,
];

/**
 * Networks with addresses of their own, so that a wallet there is another wallet. They have no
 * number the way Ethereum's networks do. These can't be one of those.
 */
export const BITCOIN = { id: -1, name: "Bitcoin", native: coinNamed("bitcoin") };
export const SOLANA = { id: -2, name: "Solana", native: coinNamed("solana") };
/** Where Folioheron has to look for itself whether anything moved. */
export const UNTOLD_IDS = NETWORKS.filter((n) => n.webhook === null).map((n) => n.id);

const PLACES = [...NETWORKS, BITCOIN, SOLANA];
export const PLACE_IDS = PLACES.map((p) => p.id);

/** Whether an address is one on Ethereum and the networks that work like it. */
export const isEthereumAddress = (address: string) => /^0x/i.test(address);

/**
 * The name to show next to a balance. Null where it goes without saying: on Ethereum, and for BTC
 * on Bitcoin.
 */
export function elsewhere(chainId: number, contract?: string): string | null {
  const place = PLACES.find((p) => p.id === chainId);
  if (!place || place === ETHEREUM) return null;
  return chainId < 0 && contract === place.native.contract ? null : place.name;
}

/** The key Folioheron keeps a network's token under. */
export function keyOf(network: Network, address: string): string {
  const lower = address.toLowerCase();
  if (lower === network.nativeAddress) return network.native.contract;
  const known = network.tokens.find((t) => t.address === lower);
  if (known) return known.contract;
  return network === ETHEREUM ? lower : `${network.key}:${lower}`;
}

/** Where a coin's contract is on a network, or null when it isn't known to be there. */
export function addressOn(network: Network, key: string): string | null {
  const known = network.tokens.find((t) => t.contract === key && !t.lentOn);
  if (known) return known.address;
  if (network === ETHEREUM) return key.startsWith("0x") ? key : null;
  return key.startsWith(`${network.key}:`) ? key.slice(network.key.length + 1) : null;
}

/** The network and address in a key such as "base:0x…", or in a plain address on Ethereum. */
export function splitKey(key: string): { network: Network; address: string } | null {
  const [, prefix, address] = /^(?:([a-z]+):)?(0x[\da-f]{40})$/.exec(key) ?? [];
  const network = NETWORKS.find((n) => n.key === (prefix ?? ETHEREUM.key));
  return network && address ? { network, address } : null;
}

/** Whether this can be the key of a coin: ETH, a contract, or a coin by its price id. */
export const isCoinKey = (key: string) =>
  key === NATIVE || /^coingecko:[a-z\d._-]+$/.test(key) || splitKey(key) !== null;
