import { ABOUT } from "@/lib/values";
import type { MetadataRoute } from "next";
import { BUYING_REGULARLY, regularQuestion } from "@/lib/buying-regularly";
import { AS_LARGE_AS, ASKED_SMALLER, largeAsPath } from "@/lib/as-large-as";
import { appUrl } from "@/lib/config";
import { bumpyPath, HOW_BUMPY } from "@/lib/bumps";
import { CHECK_ADDRESS } from "@/lib/check-address";
import { CHECK_WEBSITE } from "@/lib/check-website";
import { TRANSACTION } from "@/lib/transaction";
import { WHICH_WALLET } from "@/lib/which-wallet";
import { MOVE_OFF } from "@/lib/move-off-exchange";
import { WRONG_ADDRESS } from "@/lib/wrong-address";
import { SCAMMED } from "@/lib/scammed";
import { CHANGE_NETWORK } from "@/lib/change-network";
import { COIN_DROPPED } from "@/lib/coin-dropped";
import { ATM } from "@/lib/atm";
import { UNSTAKE } from "@/lib/unstake";
import { LOST_DEVICE } from "@/lib/lost-device";
import { STUCK_PAYMENT } from "@/lib/stuck-payment";
import { INHERITED } from "@/lib/inherited";
import { TOO_GOOD } from "@/lib/too-good";
import { SEND_ABROAD } from "@/lib/send-abroad";
import { MET_ONLINE } from "@/lib/met-online";
import { ACCOUNT_LOCKED } from "@/lib/account-locked";
import { MOVING } from "@/lib/moving";
import { CHARITY } from "@/lib/charity";
import { CRYPTO_CARD } from "@/lib/crypto-card";
import { DIVORCE } from "@/lib/divorce";
import { PAID_IN_CRYPTO } from "@/lib/paid-in-crypto";
import { RETIREMENT } from "@/lib/retirement";
import { INSURED } from "@/lib/insured";
import { SECURE_ACCOUNTS } from "@/lib/secure-accounts";
import { REAL_MESSAGE } from "@/lib/real-message";
import { TAX_LETTER } from "@/lib/tax-letter";
import { BANKRUPT } from "@/lib/exchange-bankrupt";
import { GIVE_FAMILY } from "@/lib/give-family";
import { TAKE_CRYPTO } from "@/lib/take-crypto";
import { TRUST_EXCHANGE } from "@/lib/trust-exchange";
import { FAMILY_SCAM } from "@/lib/family-scam";
import { BORROWED_TRADING } from "@/lib/borrowed-trading";
import { ORDER_TYPES } from "@/lib/order-types";
import { BUY_WITH_CRYPTO } from "@/lib/buy-with-crypto";
import { SELL_ALL } from "@/lib/sell-all";
import { STILL_ALIVE } from "@/lib/still-alive";
import { WALLET_ASKS } from "@/lib/wallet-asks";
import { FREE_COIN } from "@/lib/free-coin";
import { BACKUP_TEST } from "@/lib/backup-test";
import { GET_PAID } from "@/lib/get-paid";
import { HOW_MUCH } from "@/lib/how-much";
import { HALVING } from "@/lib/halving";
import { LOAN } from "@/lib/loan";
import { MONTHS } from "@/lib/months";
import { BITCOIN_SHARE } from "@/lib/bitcoin-share";
import { LIVE_OFF } from "@/lib/live-off";
import { NEW_NAMES } from "@/lib/new-names";
import { EXCHANGE_FEES } from "@/lib/exchange-fees";
import { FUNDS_PAGE } from "@/lib/funds";
import { MINING } from "@/lib/mining";
import { ON_THIS_DAY } from "@/lib/on-this-day";
import { MOOD } from "@/lib/mood";
import { NETWORK_FEES } from "@/lib/fee-list";
import { RECORDS } from "@/lib/record-list";
import { COINS_TO_COME } from "@/lib/supply-list";
import { STABLECOINS } from "@/lib/stable-list";
import { PRICE_BOX } from "@/lib/price-box";
import { PROFIT } from "@/lib/profit";
import { CALENDAR } from "@/lib/calendar";
import { LEARN } from "@/lib/lessons";
import { QUIZ } from "@/lib/quiz";
import { SCAM_CHECK } from "@/lib/scam-signs";
import { PRACTICE } from "@/lib/practice";
import { SAFETY } from "@/lib/safety-steps";
import { STAKING } from "@/lib/staking";
import { COMMON_COINS, COMMON_CURRENCIES, CONVERTER, pairPath } from "@/lib/convert";
import { FAMOUS } from "@/lib/famous-list";
import { GUIDES } from "@/lib/guides";
import { coinQuestion, HAD_BOUGHT } from "@/lib/had-bought";
import { logError } from "@/lib/log";
import { marketCoins } from "@/lib/market-data";
import { TOOLS } from "@/lib/tools";
import { WORD_LIST } from "@/lib/word-list";

export const dynamic = "force-dynamic";

const PAGES = [
  "",
  TOOLS,
  "/market",
  "/market/today",
  "/market/compare",
  CONVERTER,
  HAD_BOUGHT,
  BUYING_REGULARLY,
  PROFIT,
  STAKING,
  LOAN,
  LIVE_OFF,
  AS_LARGE_AS,
  PRICE_BOX,
  NETWORK_FEES,
  STABLECOINS,
  RECORDS,
  COINS_TO_COME,
  MOOD,
  BITCOIN_SHARE,
  HALVING,
  MONTHS,
  HOW_BUMPY,
  CHECK_ADDRESS,
  NEW_NAMES,
  EXCHANGE_FEES,
  CHECK_WEBSITE,
  TRANSACTION,
  WHICH_WALLET,
  MOVE_OFF,
  WRONG_ADDRESS,
  SCAMMED,
  SELL_ALL,
  STILL_ALIVE,
  WALLET_ASKS,
  FREE_COIN,
  BACKUP_TEST,
  CHANGE_NETWORK,
  COIN_DROPPED,
  ATM,
  UNSTAKE,
  LOST_DEVICE,
  STUCK_PAYMENT,
  INHERITED,
  TOO_GOOD,
  SEND_ABROAD,
  MET_ONLINE,
  ACCOUNT_LOCKED,
  MOVING,
  CHARITY,
  CRYPTO_CARD,
  DIVORCE,
  PAID_IN_CRYPTO,
  RETIREMENT,
  INSURED,
  SECURE_ACCOUNTS,
  REAL_MESSAGE,
  TAX_LETTER,
  BANKRUPT,
  GIVE_FAMILY,
  TAKE_CRYPTO,
  TRUST_EXCHANGE,
  FAMILY_SCAM,
  BORROWED_TRADING,
  ORDER_TYPES,
  BUY_WITH_CRYPTO,
  GET_PAID,
  HOW_MUCH,
  FUNDS_PAGE,
  MINING,
  ON_THIS_DAY,
  SCAM_CHECK,
  SAFETY,
  PRACTICE,
  CALENDAR,
  "/market/famous-wallets",
  "/market/big-moves",
  "/guides",
  LEARN,
  QUIZ,
  WORD_LIST,
  "/help",
  "/privacy",
  ABOUT,
];

/** Every page that is open to all, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const coins = await marketCoins().catch((err) => {
    logError("[sitemap] Coins failed:", err);
    return [];
  });
  const listed = coins.filter((c) => c.isTop);
  const largest = listed
    .filter((c) => c.rank !== null)
    .sort((a, b) => a.rank! - b.rank!)
    .slice(0, COMMON_COINS);
  return [
    ...PAGES,
    ...GUIDES.map((id) => `/guides/${id}`),
    ...FAMOUS.map(({ id }) => `/market/famous-wallets/${id}`),
    ...listed.map(({ id }) => `/market/${encodeURIComponent(id)}`),
    ...largest.map(({ id }) => coinQuestion(id)),
    ...largest.map(({ id }) => regularQuestion(id)),
    ...largest.map(({ id }) => bumpyPath(id)),
    ...ASKED_SMALLER.filter(({ id }) => listed.some((c) => c.id === id)).map(({ id }) =>
      largeAsPath(id)
    ),
    ...largest.flatMap(({ id }) => COMMON_CURRENCIES.map((code) => pairPath(id, code))),
  ].map((path) => ({ url: `${appUrl()}${path}` }));
}
