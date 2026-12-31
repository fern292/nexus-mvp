import type { NamedCoin } from "@/lib/coin-names";
import type { HeldCoin } from "@/lib/sell-plan";

export const CHILDREN = "/portfolio/children";
export const MAX_CHILDREN = 20;
export const MAX_SHARES = 50;
export const MAX_NICKNAME = 30;

/** Some of a coin that was set aside for a child. It never moves. */
export interface Share {
  id: string;
  coin: NamedCoin;
  amount: number;
  /** What it was worth on the day it was set aside, in dollars. */
  thenUsd: number;
  day: string;
}

export interface Child {
  id: string;
  nickname: string;
  shares: Share[];
}

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= max;
const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

function isShare(value: unknown): value is Share {
  const share = value as Share | null;
  return (
    isText(share?.id, 50) &&
    isText(share.coin?.contract, 200) &&
    typeof share.coin.name === "string" &&
    typeof share.coin.symbol === "string" &&
    (share.coin.id === null || typeof share.coin.id === "string") &&
    isCount(share.amount) &&
    isCount(share.thenUsd) &&
    /^\d{4}-\d\d-\d\d$/.test(share.day)
  );
}

/** What the browser kept, without anything that isn't as it should be. */
export function readChildren(text: string | null): Child[] {
  try {
    const kept: unknown = JSON.parse(text ?? "[]");
    if (!Array.isArray(kept)) return [];
    return kept
      .filter((c: Child | null) => isText(c?.id, 50) && isText(c.nickname, MAX_NICKNAME))
      .slice(0, MAX_CHILDREN)
      .map(({ id, nickname, shares }: Child) => ({
        id,
        nickname,
        shares: (Array.isArray(shares) ? shares : []).filter(isShare).slice(0, MAX_SHARES),
      }));
  } catch {
    return [];
  }
}

/** How much of each coin is set aside, for all children together. */
export function setAsideOf(children: Child[]): Map<string, number> {
  const all = new Map<string, number>();
  for (const { coin, amount } of children.flatMap((c) => c.shares)) {
    all.set(coin.contract, (all.get(coin.contract) ?? 0) + amount);
  }
  return all;
}

/** What is left of each coin to set aside. */
export function leftOf(held: HeldCoin[], children: Child[]): HeldCoin[] {
  const taken = setAsideOf(children);
  return held
    .map((own) => ({ ...own, amount: own.amount - (taken.get(own.coin.contract) ?? 0) }))
    .filter((own) => own.amount * own.priceUsd > 0.005);
}

/** Coins of which more is set aside than there is, as some were sold since. */
export function tooMuch(held: HeldCoin[], children: Child[]) {
  const names = new Map(
    children.flatMap((c) => c.shares).map((s) => [s.coin.contract, s.coin] as const)
  );
  return [...setAsideOf(children)].flatMap(([contract, amount]) => {
    const has = held.find((h) => h.coin.contract === contract)?.amount ?? 0;
    // Rounding may leave a speck.
    return amount > has * 1.000001 ? [{ coin: names.get(contract)!, amount, has }] : [];
  });
}

/** What a child's coins are worth now. Those without a price today count as they were. */
export function worthOf({ shares }: Child, held: HeldCoin[]) {
  const rows = shares.map((share) => {
    const price = held.find((h) => h.coin.contract === share.coin.contract)?.priceUsd;
    return { share, nowUsd: price === undefined ? null : share.amount * price };
  });
  const thenUsd = shares.reduce((sum, s) => sum + s.thenUsd, 0);
  const nowUsd = rows.reduce((sum, r) => sum + (r.nowUsd ?? r.share.thenUsd), 0);
  return { rows, thenUsd, nowUsd };
}
