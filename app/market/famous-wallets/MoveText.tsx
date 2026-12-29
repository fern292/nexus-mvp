import { useTr } from "@/components/Language";
import type { FamousMove } from "@/lib/famous-list";
import { formatAmount } from "@/lib/format";

/** A big move in a few words. */
export function MoveText({ move }: { move: FamousMove }) {
  const tr = useTr();
  const what = `${formatAmount(Math.abs(move.amount))} ${move.symbol}`;
  const worth = tr.price(Math.abs(move.valueUsd));
  return (
    <>
      {move.amount < 0 ? tr("{0} left ({1})", what, worth) : tr("{0} came in ({1})", what, worth)}
    </>
  );
}
