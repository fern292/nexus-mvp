/** Where anyone sees what sending costs on each network right now. */
export const NETWORK_FEES = "/market/fees";

/** What a plain transaction costs on one network. */
export interface NetworkFee {
  name: string;
  /** The coin the fee is paid in. */
  symbol: string;
  contract: string;
  coinId: string | null;
  /** In that coin, for sending that coin. Null when the network didn't answer. */
  coin: number | null;
  /** In that coin, for sending a stablecoin. Null as well where there are none, as on Bitcoin. */
  token: number | null;
  hasTokens: boolean;
  /** What one of that coin costs, in dollars. */
  price: number | null;
}

export interface NetworkFees {
  data: NetworkFee[];
  fetchedAt: number;
}

/** Cheapest first. One without a known cost goes last. */
export const byCost = (a: NetworkFee, b: NetworkFee) => costOf(a) - costOf(b);
const costOf = ({ coin, price }: NetworkFee) =>
  coin === null || price === null ? Number.MAX_VALUE : coin * price;
