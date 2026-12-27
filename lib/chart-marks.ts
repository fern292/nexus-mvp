import type { Purchase } from "@/lib/position";

export interface Mark {
  id: string;
  kind: Purchase["kind"];
  at: number;
  /** On the line, as the price someone paid can be a little off it. */
  usd: number;
}

/** Where purchases and sales go on a line of prices, oldest first. Those before it are left out. */
export function placeMarks(
  points: Array<{ at: string; totalUsd: number }>,
  trades: Purchase[]
): Mark[] {
  if (points.length < 2) return [];
  const line = points.map((p) => ({ at: new Date(p.at).getTime(), usd: p.totalUsd }));
  const last = line[line.length - 1];
  return trades
    .flatMap(({ id, kind, boughtOn }) => {
      // Only the day is known, so it goes in the middle. Today that can still be to come.
      const at = Math.min(new Date(`${boughtOn}T12:00:00Z`).getTime(), last.at);
      if (at < line[0].at) return [];
      const next = Math.max(
        1,
        line.findIndex((p) => p.at >= at)
      );
      const [a, b] = [line[next - 1], line[next]];
      const usd = a.usd + ((b.usd - a.usd) * (at - a.at)) / (b.at - a.at || 1);
      return [{ id, kind, at, usd }];
    })
    .sort((a, b) => a.at - b.at);
}
