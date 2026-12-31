/** The last day someone opened these addresses and compared them with other sources. */
export const SITES_CHECKED = "2026-12-31";

/**
 * How much it says when someone else's address has this name in it. "own" is a made-up name, which
 * hardly anybody else has a reason to use. "word" also means something else, as "ledger" does.
 * "none" is in the address of many honest websites, as "bitcoin" is.
 */
export type NameKind = "own" | "word" | "none";

export interface OfficialSite {
  name: string;
  group: "exchange" | "wallet" | "other";
  /** Without "www.". Whatever comes before one of these belongs to them too. The first is shown. */
  sites: string[];
  kind: NameKind;
}

const list = (
  group: OfficialSite["group"],
  rows: Array<[name: string, kind: NameKind, ...sites: string[]]>
) => rows.map(([name, kind, ...sites]): OfficialSite => ({ name, group, kind, sites }));

export const OFFICIAL: OfficialSite[] = [
  ...list("exchange", [
    ["Backpack", "word", "backpack.exchange", "backpack.app"],
    ["Binance", "own", "binance.com"],
    ["Binance.US", "own", "binance.us"],
    ["BISON", "word", "bisonapp.com"],
    ["Bit2Me", "own", "bit2me.com"],
    ["Bitcoin.de", "none", "bitcoin.de"],
    ["Bitfinex", "own", "bitfinex.com"],
    ["bitFlyer", "own", "bitflyer.com"],
    ["Bitget", "own", "bitget.com"],
    ["Bitpanda", "own", "bitpanda.com"],
    ["Bitso", "own", "bitso.com"],
    ["Bitstamp", "own", "bitstamp.net"],
    ["Bitvavo", "own", "bitvavo.com"],
    ["Bybit", "own", "bybit.com", "bybit.eu"],
    ["Coinbase", "own", "coinbase.com"],
    ["Coinhouse", "own", "coinhouse.com"],
    ["Crypto.com", "none", "crypto.com"],
    ["eToro", "own", "etoro.com"],
    ["Foxbit", "own", "foxbit.com.br"],
    ["Gate", "none", "gate.com", "gate.io"],
    ["Gemini", "word", "gemini.com"],
    ["HTX", "word", "htx.com"],
    ["Kraken", "word", "kraken.com"],
    ["KuCoin", "own", "kucoin.com"],
    ["Lemon", "none", "lemon.me"],
    ["Mercado Bitcoin", "own", "mercadobitcoin.com.br"],
    ["MEXC", "own", "mexc.com"],
    ["Nexo", "word", "nexo.com"],
    ["OKX", "word", "okx.com"],
    ["Paymium", "own", "paymium.com"],
    ["Ripio", "word", "ripio.com"],
    ["Robinhood", "word", "robinhood.com"],
    ["SatoshiTango", "own", "satoshitango.com"],
    ["SwissBorg", "own", "swissborg.com"],
    ["Upbit", "own", "upbit.com"],
  ]),
  ...list("wallet", [
    ["Atomic Wallet", "own", "atomicwallet.io"],
    ["BitBox", "word", "bitbox.swiss"],
    ["BlueWallet", "own", "bluewallet.io"],
    ["Coldcard", "own", "coldcard.com"],
    ["Electrum", "word", "electrum.org"],
    ["Exodus", "word", "exodus.com"],
    ["Keystone", "word", "keyst.one"],
    ["Ledger", "word", "ledger.com"],
    ["MetaMask", "own", "metamask.io", "metamask.com"],
    ["Phantom", "word", "phantom.com", "phantom.app"],
    ["Rabby", "word", "rabby.io"],
    ["Rainbow", "none", "rainbow.me"],
    ["SafePal", "own", "safepal.com"],
    ["Solflare", "own", "solflare.com"],
    ["Tangem", "word", "tangem.com"],
    ["Trezor", "own", "trezor.io"],
    ["Trust Wallet", "own", "trustwallet.com"],
    ["Zengo", "word", "zengo.com"],
  ]),
  ...list("other", [
    ["Aave", "word", "aave.com"],
    ["bitcoin.org", "none", "bitcoin.org"],
    ["CoinGecko", "own", "coingecko.com"],
    ["CoinMarketCap", "own", "coinmarketcap.com"],
    ["Ethereum.org", "none", "ethereum.org"],
    ["Etherscan", "own", "etherscan.io"],
    ["Folioheron", "own", "folioheron.com"],
    ["Lido", "word", "lido.fi"],
    ["mempool.space", "none", "mempool.space"],
    ["MoonPay", "own", "moonpay.com"],
    ["OpenSea", "own", "opensea.io"],
    ["Solscan", "own", "solscan.io"],
    ["Uniswap", "own", "uniswap.org"],
    ["WalletConnect", "own", "walletconnect.com", "reown.com"],
  ]),
];
