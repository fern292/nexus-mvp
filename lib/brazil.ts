/** When all sales of a month bring in no more than this, in reais, none of the gain is taxed. */
export const BRAZIL_LIMIT = 35_000;

const cents = (amount: number) => Math.round(amount * 100) / 100;

/** The sales of one month, written as 2026-03. */
export interface BrazilMonth {
  month: string;
  received: number;
  /** The gains of the sales that made something. Losses don't come off them. */
  gains: number;
  taxed: number;
}

/** What selling comes to in one month. */
export const countMonth = (received: number, gains: number) =>
  received > BRAZIL_LIMIT ? cents(gains) : 0;

/** The months something was sold in, the earliest first. Sales of a coin on one day are one. */
export function countBrazil(
  lots: Array<{
    coin: { contract: string };
    soldOn: string;
    receivedUsd: number;
    gainUsd: number | null;
  }>
): BrazilMonth[] {
  const months = new Map<string, { received: number; sales: Map<string, number> }>();
  for (const { coin, soldOn, receivedUsd, gainUsd } of lots) {
    const month = soldOn.slice(0, 7);
    const own = months.get(month) ?? { received: 0, sales: new Map<string, number>() };
    own.received += receivedUsd;
    const sale = `${coin.contract} ${soldOn}`;
    own.sales.set(sale, (own.sales.get(sale) ?? 0) + (gainUsd ?? 0));
    months.set(month, own);
  }
  return [...months]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, { received, sales }]) => {
      const gains = cents([...sales.values()].reduce((sum, gain) => sum + Math.max(0, gain), 0));
      return { month, received: cents(received), gains, taxed: countMonth(received, gains) };
    });
}
