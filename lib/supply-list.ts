import type { ListedCoin } from "@/lib/market";

/** Where anyone sees which large coins have many more left to release. */
export const COINS_TO_COME = "/market/coins-to-come";

export interface SupplyCoin extends Pick<ListedCoin, "contract" | "symbol" | "name"> {
  id: string;
  price: number;
  /** How many people can buy and sell now. */
  now: number;
  /** How many there will be. Without a fixed limit, those that exist, also the locked ones. */
  end: number;
  hasLimit: boolean;
  /** Whether most of the rest exists already and is only locked, and not still to be made. */
  isLocked: boolean;
}

export interface SupplyList {
  /** The largest first. */
  data: SupplyCoin[];
  fetchedAt: number;
}

/** With more than this to come, in percent, a lot can still reach the market. */
export const MANY_TO_COME = 25;

type Counts = Pick<SupplyCoin, "now" | "end">;

/** How many of all the coins aren't out yet, in percent. */
export const toCome = ({ now, end }: Counts) => (1 - now / end) * 100;

/** What those would cost at the price of today, in dollars. */
export const worthToCome = ({ now, end, price }: Counts & Pick<SupplyCoin, "price">) =>
  (end - now) * price;
