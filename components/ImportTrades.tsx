"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { PlaceField } from "@/components/PlaceField";
import { Notice, primaryButton, secondaryButton } from "@/components/ui";
import { api, errorMessage, type ImportAnswer, refreshHoldings } from "@/lib/client-api";
import { usePortfolio } from "@/lib/use-portfolio";
import { FileProblem, readTradeFile, type TradeFile } from "@/lib/trade-files";

const MAX_BYTES = 10_000_000;
const count = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
/** "3 purchases, 1 sale and 12 rewards", without the parts there are none of. */
const describe = (of: { purchases: number; sales: number; rewards: number }) =>
  [
    of.purchases && count(of.purchases, "purchase"),
    of.sales && count(of.sales, "sale"),
    of.rewards && count(of.rewards, "reward"),
  ]
    .filter(Boolean)
    .join(", ")
    .replace(/, (?=[^,]*$)/, " and ");

/** What the trades of a file do to the amounts: nothing, or count in a portfolio kept by hand. */
type Target = { portfolioId: string | null };

const send = (file: TradeFile, leaveOut: string[], target?: Target & { place: string }) =>
  api<{ data: ImportAnswer }>("/api/purchases/import", "POST", {
    trades: file.trades,
    leaveOut,
    save: target !== undefined,
    ...target,
  }).then(({ data }) => data);

function ImportForm({
  onSaved,
  onClose,
}: {
  onSaved: (ids: string[], oversold: string[]) => void;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { portfolios } = usePortfolio();
  const typed = (portfolios ?? []).filter((p) => !p.isSynced);
  const [leaveOut, setLeaveOut] = useState<string[]>([]);
  // Not chosen for anyone, as the wrong one counts every coin twice.
  const [target, setTarget] = useState<Target>();
  const [place, setPlace] = useState("");

  const read = useMutation({
    mutationFn: async (chosen: File) => {
      if (chosen.size > MAX_BYTES) throw new FileProblem("That file is too large");
      const file = readTradeFile(await chosen.text());
      if (file.trades.length === 0) {
        throw new FileProblem("There are no purchases, sales or rewards of coins in that file");
      }
      return { file, answer: await send(file, []) };
    },
    onSuccess: ({ file }) => setPlace(file.isExchange ? file.source : ""),
    onMutate: () => {
      setLeaveOut([]);
      setTarget(undefined);
    },
  });
  const save = useMutation({
    mutationFn: () => send(read.data!.file, leaveOut, { ...target!, place }),
    onSuccess: async ({ saved, oversold }) => {
      await refreshHoldings(queryClient);
      onSaved(saved ?? [], oversold);
    },
  });

  const found = read.data;
  const coins = found?.answer.coins ?? [];
  const chosen = coins.filter((c) => !leaveOut.includes(c.contract));
  const sum = (of: "purchases" | "sales" | "rewards" | "estimated") =>
    chosen.reduce((total, coin) => total + coin[of], 0);
  const left = found
    ? [
        ...found.file.left.map((l) => `${l.count.toLocaleString("en-US")} × ${l.reason}`),
        found.answer.unreadable > 0 &&
          `${found.answer.unreadable} × lines with a day or an amount that can't be right`,
        found.answer.unknownSymbols.length > 0 &&
          `Coins Nexus doesn't know: ${found.answer.unknownSymbols.join(", ")}`,
        found.answer.unpriced.length > 0 &&
          `Trades without a known price that day: ${found.answer.unpriced.join(", ")}`,
      ].filter((text) => typeof text === "string")
    : [];
  const error = read.error ?? save.error;

  return (
    <div className="space-y-5 text-[15px]">
      {!found && (
        <div className="space-y-3 text-soft">
          <p>Choose a CSV file from:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <b className="font-semibold text-ink">Coinbase:</b> your transaction history, under
              Statements or Documents.
            </li>
            <li>
              <b className="font-semibold text-ink">Binance:</b> Trade History, under Spot Order.
              Convert history works too. For rewards, also choose the Transaction History.
            </li>
            <li>
              <b className="font-semibold text-ink">Anywhere else:</b> a table with the columns Date
              (like 2026-03-14), Type (Buy, Sell or Reward), Coin (like BTC), Amount and Total in
              dollars.
            </li>
          </ul>
          <p className="text-mute">
            The file stays on your device. Only the purchases, sales and rewards in it are sent to
            Nexus.
          </p>
        </div>
      )}

      <label
        className={`${found ? secondaryButton : primaryButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent`}
      >
        {read.isPending ? "Reading..." : found ? "Choose another file" : "Choose a file"}
        <input
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          disabled={read.isPending || save.isPending}
          onChange={(e) => {
            const file = e.target.files?.[0];
            // Lets the same file be chosen again after it was changed.
            e.target.value = "";
            save.reset();
            if (file) read.mutate(file);
          }}
          className="sr-only"
        />
      </label>

      {found && coins.length > 0 && (
        <fieldset disabled={save.isPending}>
          <legend className="mb-1 text-soft">
            Found in {found.file.source}. Check that these are the right coins:
          </legend>
          <ul className="max-h-64 overflow-y-auto">
            {coins.map((coin) => (
              <li key={coin.contract} className="border-t border-line">
                <label className="flex cursor-pointer items-center gap-3 py-2.5 pr-1">
                  <TokenMark contract={coin.contract} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {coin.name} <span className="text-mute">{coin.symbol}</span>
                    </span>
                    <span className="block text-sm text-mute">{describe(coin)}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={!leaveOut.includes(coin.contract)}
                    onChange={() =>
                      setLeaveOut((old) =>
                        old.includes(coin.contract)
                          ? old.filter((c) => c !== coin.contract)
                          : [...old, coin.contract]
                      )
                    }
                    className="h-5 w-5 shrink-0 accent-accent"
                  />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      {found && coins.length === 0 && (
        <Notice tone="info">
          {found.answer.known > 0
            ? "Everything in this file is already here."
            : "Nothing in this file can be added."}
        </Notice>
      )}

      {found && (
        <div className="space-y-2 text-sm text-mute">
          {found.answer.known > 0 && coins.length > 0 && (
            <p>{count(found.answer.known, "trade is", "trades are")} already here and left out.</p>
          )}
          {sum("estimated") > 0 && (
            <p>
              The file doesn&apos;t give dollars for {count(sum("estimated"), "trade")}. Nexus uses
              what the coin cost that day, so check those if you need them to the cent.
            </p>
          )}
          {left.length > 0 && (
            <details>
              <summary className="cursor-pointer rounded text-soft">What is left out</summary>
              <ul className="mt-1 list-disc pl-5">
                {left.map((text) => (
                  <li key={text} className="break-words">
                    {text}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      {coins.length > 0 && (
        <fieldset disabled={save.isPending}>
          <legend className="mb-1 font-medium text-ink">
            Does Nexus already count these coins in what you have?
          </legend>
          {[
            { portfolioId: null, text: "Yes, or they are in my wallets. Only add the history." },
            ...typed.map((p) => ({ portfolioId: p.id, text: `No, add them to ${p.name}` })),
          ].map(({ portfolioId, text }) => (
            <label key={portfolioId} className="flex cursor-pointer items-start gap-3 py-1.5">
              <input
                type="radio"
                name="target"
                checked={target?.portfolioId === portfolioId}
                onChange={() => setTarget({ portfolioId })}
                className="mt-1 h-4 w-4 shrink-0 accent-accent"
              />
              {text}
            </label>
          ))}
          {typed.length === 0 && (
            <p className="text-sm text-mute">
              To have them counted, make a portfolio that isn&apos;t synced first.
            </p>
          )}
        </fieldset>
      )}

      {coins.length > 0 && (
        <PlaceField
          label="Which wallet or exchange is the file from?"
          usual={typed.find((p) => p.id === target?.portfolioId)?.name}
          value={place}
          onChange={setPlace}
        />
      )}

      {error && <Notice tone="error">{errorMessage(error)}</Notice>}
      <div className="flex flex-wrap gap-2">
        {coins.length > 0 && (
          <button
            onClick={() => save.mutate()}
            disabled={chosen.length === 0 || !target || save.isPending || read.isPending}
            className={primaryButton}
          >
            {save.isPending
              ? "Adding..."
              : `Add ${describe({ purchases: sum("purchases"), sales: sum("sales"), rewards: sum("rewards") }) || "nothing"}`}
          </button>
        )}
        <button onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </div>
  );
}

/** A button that brings in purchases and sales from an exchange's file, and can take them back. */
export function ImportTrades() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [oversold, setOversold] = useState<string[]>([]);
  const undo = useMutation({
    mutationFn: () => api("/api/purchases", "DELETE", { ids: saved }),
    onSuccess: async () => {
      setSaved([]);
      setOversold([]);
      await refreshHoldings(queryClient);
    },
  });
  return (
    <>
      <button onClick={() => setOpen(true)} className={primaryButton}>
        <Icon name="plus" />
        Import from a file
      </button>
      {saved.length > 0 && (
        <button onClick={() => undo.mutate()} disabled={undo.isPending} className={secondaryButton}>
          Undo adding {saved.length.toLocaleString("en-US")}
        </button>
      )}
      {oversold.length > 0 && (
        <Notice tone="info">
          The file sells more {oversold.join(", ")} than it buys, so you have none of{" "}
          {oversold.length === 1 ? "it" : "them"} left there.
        </Notice>
      )}
      {undo.error && <Notice tone="error">{errorMessage(undo.error)}</Notice>}
      {open && (
        <Dialog title="Import purchases and sales" onClose={() => setOpen(false)}>
          <ImportForm
            onSaved={(ids, sold) => {
              setSaved(ids);
              setOversold(sold);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        </Dialog>
      )}
    </>
  );
}
