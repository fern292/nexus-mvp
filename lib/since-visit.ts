import type { Arrival } from "@/lib/client-api";
import type { Moved } from "@/lib/weekly-summary";

/** Coins worth less than this part of everything are no news, however far they moved. */
const MIN_SHARE = 0.01;
/** In percent. */
const MIN_MOVE = 0.5;
const MOVERS = 3;

export interface SinceMove {
  contract: string;
  name: string;
  percent: number;
}

export interface SinceVisit {
  /** Null when there is nothing with a known price. */
  value: { nowUsd: number; changeUsd: number; percent: number } | null;
  /** The coins that moved most, up or down. */
  movers: SinceMove[];
  /** The newest few, and how many there were. */
  arrivals: { count: number; newest: Arrival[] };
  notices: { count: number; newest: Array<{ id: string; title: string; createdAt: string }> };
}

/**
 * What the coins someone has now did since then. Only those that are there now count, so that
 * adding some doesn't look like a gain.
 */
export function compareThen(
  coins: Array<Moved & { contract: string }>
): Pick<SinceVisit, "value" | "movers"> {
  const nowUsd = coins.reduce((sum, c) => sum + c.nowUsd, 0);
  const known = coins.flatMap((c) => (c.beforeUsd ? [{ ...c, beforeUsd: c.beforeUsd }] : []));
  const before = known.reduce((sum, c) => sum + c.beforeUsd, 0);
  if (nowUsd <= 0 || before <= 0) return { value: null, movers: [] };
  const changeUsd = known.reduce((sum, c) => sum + c.nowUsd - c.beforeUsd, 0);
  return {
    value: { nowUsd, changeUsd, percent: (changeUsd / before) * 100 },
    movers: known
      .filter((c) => Math.max(c.nowUsd, c.beforeUsd) >= nowUsd * MIN_SHARE)
      .map((c) => ({
        contract: c.contract,
        name: c.name,
        percent: (c.nowUsd / c.beforeUsd - 1) * 100,
      }))
      .filter((c) => Math.abs(c.percent) >= MIN_MOVE)
      .sort((a, b) => Math.abs(b.percent) - Math.abs(a.percent))
      .slice(0, MOVERS),
  };
}
