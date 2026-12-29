import { asWrittenDown, walletName } from "@/lib/auto-rewards";
import { readCoinHistory } from "@/lib/coin-history";
import { nameCoins } from "@/lib/coin-names";
import { placeOf } from "@/lib/coin-wallets";
import { getMarket } from "@/lib/market-data";
import { BITCOIN, ETHEREUM, isEthereumAddress, SOLANA } from "@/lib/networks";
import { NATIVE } from "@/lib/tokens";
import { findTrades, readMovements, type WalletHistory } from "@/lib/wallet-history";

interface Known {
  address: string;
  label: string | null;
  ensName: string | null;
}

/** Capitals only mean something in the addresses of Bitcoin and Solana. */
const keyOfWallet = (address: string) =>
  isEthereumAddress(address) ? address.toLowerCase() : address;

/**
 * What a wallet bought and sold, going by its transactions. `wallets` are all of this person's,
 * between which coins are only moved. With `from`, a day, it stops once it is back there, and
 * leaves staking rewards out. Throws when the wallet's main network can't be read.
 */
export async function readPast(
  userId: string,
  wallet: Known,
  wallets: Known[],
  from?: string
): Promise<WalletHistory> {
  const place = placeOf(wallet.address);
  const address = keyOfWallet(wallet.address);
  const own = new Set(wallets.map((w) => keyOfWallet(w.address)));
  const [past] = await Promise.all([
    place
      ? readCoinHistory(address, place, own, from)
      : readMovements(address, from).then((read) => ({ ...read, rewards: undefined })),
    // Coins are named from the list, which may not have been read yet.
    getMarket().catch(() => null),
  ]);
  const { steps, since, unread, rewards } = past;
  const contracts = steps.flatMap((step) => [...step.net.keys()]);
  const coins = await nameCoins(userId, [NATIVE, ...contracts]);
  const names = new Map([...coins].map(([contract, { symbol }]) => [contract, symbol]));
  for (const { native } of [ETHEREUM, BITCOIN, SOLANA]) names.set(native.contract, native.symbol);
  const found = findTrades(address, steps, names, own);
  const nameOf = (owner: string) =>
    walletName(wallets.find((w) => keyOfWallet(w.address) === owner)!);
  const moves = found.moves
    .map((move) => ({ ...move, from: nameOf(move.from), to: nameOf(move.to) }))
    // Two wallets can have been given one name.
    .filter((move) => move.from.toLowerCase() !== move.to.toLowerCase());
  const isUnread = rewards === null;
  const staking =
    isUnread || rewards?.rewards.length ? { isUnread, since: rewards?.since ?? null } : null;
  const trades = [
    ...found.trades,
    ...(await asWrittenDown(userId, walletName(wallet), rewards?.rewards ?? [])),
  ];
  return { ...found, trades, moves, since, unread, staking };
}
