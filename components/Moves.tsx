"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { TokenMark } from "@/components/icons";
import {
  inputClass,
  linkClass,
  Notice,
  Panel,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { api, errorMessage, type NamedMove, type Trade, useApi } from "@/lib/client-api";
import { formatAmount } from "@/lib/format";

const STEP = 20;

function MoveForm({ trades, onClose }: { trades: Trade[]; onClose: () => void }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const id = useId();
  const coins = [...new Map(trades.map((t) => [t.coin.contract, t.coin])).values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const places = [...new Set(trades.flatMap((t) => t.place ?? []))];
  const [move, setMove] = useState({
    contract: coins[0].contract,
    day: "",
    amount: "",
    from: "",
    to: "",
  });
  const save = useMutation({
    mutationFn: () => api("/api/moves", "POST", { moves: [move] }),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      onClose();
    },
  });
  const field = (key: keyof typeof move) => ({
    id: `${id}-${key}`,
    required: true,
    value: move[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setMove({ ...move, [key]: e.target.value }),
    className: inputClass,
  });
  const label = (key: keyof typeof move, text: string) => (
    <label htmlFor={`${id}-${key}`} className="mb-2 block text-[0.9375rem] font-medium text-soft">
      {text}
    </label>
  );
  const place = { list: `${id}-places`, maxLength: 60, autoComplete: "off" };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="space-y-4"
    >
      <p className="text-[0.9375rem] text-mute">
        {tr("This is only a note for the tax report. It doesn't change how much you have.")}
      </p>
      <div>
        {label("contract", "Which coin?")}
        <select {...field("contract")}>
          {coins.map((coin) => (
            <option key={coin.contract} value={coin.contract}>
              {coin.name} {coin.symbol && `(${coin.symbol})`}
            </option>
          ))}
        </select>
      </div>
      <div>
        {label("amount", "How much?")}
        <input inputMode="decimal" autoComplete="off" placeholder="0.5" {...field("amount")} />
      </div>
      <div>
        {label("day", "On which day?")}
        <input type="date" {...field("day")} />
      </div>
      <div>
        {label("from", "Where was it?")}
        <input placeholder={tr("Like Coinbase")} {...place} {...field("from")} />
      </div>
      <div>
        {label("to", "Where did it go?")}
        <input placeholder={tr("Like Ledger")} {...place} {...field("to")} />
      </div>
      <datalist id={`${id}-places`}>
        {places.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <p className="text-sm text-mute">
        {tr("Use the same names as with your purchases and sales, so that Nexus can match them.")}
      </p>
      {save.error && <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={save.isPending} className={primaryButton}>
          {save.isPending ? tr("Saving...") : tr("Save move")}
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          {tr("Cancel")}
        </button>
      </div>
    </form>
  );
}

/** Coins that went from one wallet or exchange to another, with a way to write one down. */
export function Moves({ trades }: { trades: Trade[] }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { data, error } = useApi<{ data: NamedMove[] }>("/api/moves");
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(STEP);
  const remove = useMutation({
    mutationFn: (id: string) => api(`/api/moves/${id}`, "DELETE"),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const moves = data?.data ?? [];
  const problem = remove.error ?? (data ? null : error);
  return (
    <Panel title={tr("Moved between wallets and exchanges")}>
      <p className="max-w-prose text-[0.9375rem] text-mute">
        {tr(
          "Moving coins isn't selling them. Write a move down and the tax report knows when those coins were bought and what they cost, also after they went to another place."
        )}
      </p>
      {problem && <Notice tone="error">{tr.any(errorMessage(problem))}</Notice>}
      <ul className="my-2">
        {moves.slice(0, shown).map(({ id, coin, amount, day, from, to }) => (
          <li
            key={id}
            className="flex items-center gap-3 border-t border-line py-3 text-[0.9375rem] first:border-t-0"
          >
            <TokenMark contract={coin.contract} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {formatAmount(amount)} {coin.symbol || coin.name}
              </p>
              <p className="break-words text-sm text-mute">
                {tr("From {0} to {1} on {2}", from, to, tr.day(day))}
              </p>
            </div>
            <button
              onClick={() => remove.mutate(id)}
              disabled={remove.isPending}
              aria-label={tr(
                "Remove the move of {0} {1}",
                formatAmount(amount),
                coin.symbol || coin.name
              )}
              className={`${linkClass} -my-2 py-2`}
            >
              {tr("Remove")}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setOpen(true)} className={secondaryButton}>
          {tr("Write down a move")}
        </button>
        {moves.length > shown && (
          <button onClick={() => setShown(shown + STEP)} className={secondaryButton}>
            {tr("Show more")}
          </button>
        )}
      </div>
      {open && (
        <Dialog title={tr("Write down a move")} onClose={() => setOpen(false)}>
          <MoveForm trades={trades} onClose={() => setOpen(false)} />
        </Dialog>
      )}
    </Panel>
  );
}
