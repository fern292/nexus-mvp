export interface PricePoint {
  at: string;
  usd: number;
}

export interface ComparedPoint {
  at: number;
  /** How far each has moved since the start, in percent. */
  a: number;
  b: number;
}

/** What a coin cost at a moment between two known prices. */
function priceAt(line: Array<{ at: number; usd: number }>, at: number): number {
  const next = Math.max(
    1,
    line.findIndex((p) => p.at >= at)
  );
  const [p, q] = [line[next - 1], line[next]];
  return p.usd + ((q.usd - p.usd) * (at - p.at)) / (q.at - p.at || 1);
}

/**
 * How two coins moved from the same start, so a coin of a cent can be next to one of thousands.
 * It starts where the prices of both are known, which is later for a young coin. Null when there
 * is no such time.
 */
export function compareCoins(a: PricePoint[], b: PricePoint[]): ComparedPoint[] | null {
  const [x, y] = [a, b].map((points) =>
    points
      .map((p) => ({ at: new Date(p.at).getTime(), usd: p.usd }))
      .filter((p) => p.usd > 0)
      .sort((p, q) => p.at - q.at)
  );
  if (x.length < 2 || y.length < 2) return null;
  const start = Math.max(x[0].at, y[0].at);
  const end = Math.min(x[x.length - 1].at, y[y.length - 1].at);
  if (start >= end) return null;
  const between = [...x, ...y].map((p) => p.at).filter((at) => at > start && at < end);
  const times = [start, ...new Set(between.sort((p, q) => p - q)), end];
  const [fromX, fromY] = [priceAt(x, start), priceAt(y, start)];
  return times.map((at) => ({
    at,
    a: (priceAt(x, at) / fromX - 1) * 100,
    b: (priceAt(y, at) / fromY - 1) * 100,
  }));
}
