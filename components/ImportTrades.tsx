"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { PlaceField } from "@/components/PlaceField";
import { Notice, primaryButton, secondaryButton } from "@/components/ui";
import {
  api,
  errorMessage,
  type ImportAnswer,
  refreshHoldings,
  type WalletHistory,
} from "@/lib/client-api";
import type { Tr } from "@/lib/language";
import { usePortfolio } from "@/lib/use-portfolio";
import { FileProblem, openTradeFile, type TradeFile } from "@/lib/trade-files";

const MAX_BYTES = 10_000_000;
const count = (tr: Tr, n: number, one: string, many = `${one}s`) =>
  tr(`{0} ${n === 1 ? one : many}`, n.toLocaleString("en-US"));
/** "3 purchases, 1 sale and 12 rewards", without the parts there are none of. */
const describe = (
  tr: Tr,
  of: { purchases: number; sales: number; rewards: number; moves?: number }
) =>
  tr.list(
    [
      of.purchases && count(tr, of.purchases, "purchase"),
      of.sales && count(tr, of.sales, "sale"),
      of.rewards && count(tr, of.rewards, "reward"),
      of.moves && count(tr, of.moves, "move"),
    ].filter((part) => typeof part === "string")
  );

/** What the trades of a file do to the amounts: nothing, or count in a portfolio kept by hand. */
type Target = { portfolioId: string | null };

const send = (file: TradeFile, leaveOut: string[], target?: Target & { place: string }) =>
  api<{ data: ImportAnswer }>("/api/purchases/import", "POST", {
    trades: file.trades,
    // They are saved on their own, with where they went.
    moves: target ? [] : file.moves,
    leaveOut,
    save: target !== undefined,
    ...target,
  }).then(({ data }) => data);

const readPast = (id: string) =>
  api<{ data: WalletHistory }>(`/api/wallets/${id}/history`).then(({ data }) => data);
const NOTHING: ImportAnswer = {
  coins: [],
  known: 0,
  unreadable: 0,
  unknownSymbols: [],
  unpriced: [],
  oversold: [],
  moves: [],
  saved: null,
};

const saveMoves = (
  moves: Array<{ contract: string; day: string; amount: number; from: string; to: string }>
) => api<{ data: { ids: string[] } }>("/api/moves", "POST", { moves }).then(({ data }) => data.ids);

/** Moves between someone's own wallets, which the tax report can use. */
function FoundMoves({ moves }: { moves: WalletHistory["moves"] }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: () => saveMoves(moves),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/moves"] }),
  });
  const added = save.data?.length;
  return (
    <div className="space-y-2 rounded-2xl bg-raised/50 p-4">
      <p>
        {tr(
          "{0} coins went between your own wallets. That isn't selling, but the tax report is more exact when it knows.",
          count(tr, moves.length, "time")
        )}
      </p>
      {added === undefined ? (
        <button onClick={() => save.mutate()} disabled={save.isPending} className={secondaryButton}>
          {save.isPending ? tr("Saving...") : tr("Write down {0}", count(tr, moves.length, "move"))}
        </button>
      ) : (
        <p role="status" className="text-mute">
          {added === 0
            ? tr("These were already written down.")
            : tr(
                "Done. {0} now under Purchases and sales.",
                count(tr, added, "move is", "moves are")
              )}
        </p>
      )}
      {save.error && <Notice tone="error">{tr.any(errorMessage(save.error))}</Notice>}
    </div>
  );
}

/** What an import wrote down, to be able to take it back. */
interface Added {
  trades: string[];
  moves: string[];
  oversold: string[];
}
const NOTHING_ADDED: Added = { trades: [], moves: [], oversold: [] };

interface PastWallet {
  id: string;
  name: string;
  /** Set for one outside Ethereum. */
  network: string | null;
}

function ImportForm({
  wallet,
  onSaved,
  onClose,
}: {
  /** Read this wallet's past in place of a file. */
  wallet?: PastWallet;
  onSaved: (added: Added) => void;
  onClose: () => void;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const isBitcoin = wallet?.network === "Bitcoin";
  const { portfolios } = usePortfolio();
  const typed = (portfolios ?? []).filter((p) => !p.isSynced);
  const [leaveOut, setLeaveOut] = useState<string[]>([]);
  // Not chosen for anyone, as the wrong one counts every coin twice.
  const [target, setTarget] = useState<Target | undefined>(wallet && { portfolioId: null });
  const [withReceived, setWithReceived] = useState(false);
  /** Kept, so that a change of mind doesn't read it all again. */
  const [past, setPast] = useState<WalletHistory>();
  const [place, setPlace] = useState("");
  const [cameFrom, setCameFrom] = useState("");
  const [wentTo, setWentTo] = useState("");

  const read = useMutation({
    mutationFn: async (chosen: File | { withReceived: boolean }) => {
      if (!(chosen instanceof File)) {
        const known = past ?? (await readPast(wallet!.id));
        setPast(known);
        const { trades, received, left } = known;
        const file: TradeFile = {
          source: wallet!.name,
          isExchange: true,
          trades: chosen.withReceived ? [...trades, ...received] : trades,
          moves: [],
          left,
        };
        const answer = file.trades.length > 0 ? await send(file, []) : NOTHING;
        return { file, answer };
      }
      if (chosen.size > MAX_BYTES) throw new FileProblem("That file is too large");
      const file = await openTradeFile(chosen);
      if (file.trades.length + file.moves.length === 0) {
        throw new FileProblem("There are no purchases, sales or rewards of coins in that file");
      }
      return { file, answer: await send(file, []) };
    },
    onSuccess: ({ file }) => setPlace(file.isExchange ? file.source : ""),
    onMutate: () => {
      setLeaveOut([]);
      setCameFrom("");
      setWentTo("");
      if (!wallet) setTarget(undefined);
    },
  });
  const save = useMutation({
    mutationFn: async (): Promise<Added> => {
      // These go first: if the rest fails, trying again passes over the ones that are there.
      const moved = moves.length > 0 ? await saveMoves(moves) : [];
      if (chosen.length === 0) return { ...NOTHING_ADDED, moves: moved };
      const { saved, oversold } = await send(read.data!.file, leaveOut, { ...target!, place });
      return { trades: saved ?? [], moves: moved, oversold };
    },
    onSuccess: async (added) => {
      await refreshHoldings(queryClient);
      onSaved(added);
    },
  });

  const found = read.data;
  const coins = found?.answer.coins ?? [];
  const chosen = coins.filter((c) => !leaveOut.includes(c.contract));
  const ways = (found?.answer.moves ?? []).filter((m) => !leaveOut.includes(m.contract));
  const own = place.trim() || found?.file.source || "";
  /** Only those with a place at the other end can be written down. */
  const moves = ways.flatMap(({ contract, day, amount, isIn }) => {
    const other = (isIn ? cameFrom : wentTo).trim();
    if (!other) return [];
    return [{ contract, day, amount, from: isIn ? other : own, to: isIn ? own : other }];
  });
  const received = ways.filter((m) => m.isIn).length;
  const sum = (of: "purchases" | "sales" | "rewards" | "estimated") =>
    chosen.reduce((total, coin) => total + coin[of], 0);
  const left = found
    ? [
        ...found.file.left.map((l) => `${l.count.toLocaleString("en-US")} × ${tr(l.reason)}`),
        found.answer.unreadable > 0 &&
          tr("{0} × lines with a day or an amount that can't be right", found.answer.unreadable),
        found.answer.unknownSymbols.length > 0 &&
          tr("Coins Folioheron doesn't know: {0}", found.answer.unknownSymbols.join(", ")),
        found.answer.unpriced.length > 0 &&
          tr("Trades without a known price that day: {0}", found.answer.unpriced.join(", ")),
      ].filter((text) => typeof text === "string")
    : [];
  const error = read.error ?? save.error;

  return (
    <div className="space-y-5 text-[0.9375rem]">
      {wallet && (
        <>
          <p className="text-soft">
            {isBitcoin
              ? tr(
                  "Bitcoin only shows coins coming in and going out, not what was paid for them. Folioheron lists the times coins came in, and you can count those as bought that day."
                )
              : tr(
                  "Folioheron looks for coins this wallet swapped for others or for dollar coins like USDC. The price is what they cost that day, unless dollars were part of it."
                )}
          </p>
          {!past && (
            <button
              onClick={() => read.mutate({ withReceived })}
              disabled={read.isPending}
              className={primaryButton}
            >
              {read.isPending ? tr("Reading...") : tr("Read its history")}
            </button>
          )}
          {past && past.received.length > 0 && (
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={withReceived}
                disabled={read.isPending || save.isPending}
                onChange={(e) => {
                  setWithReceived(e.target.checked);
                  read.mutate({ withReceived: e.target.checked });
                }}
                className="mt-0.5 h-5 w-5 shrink-0 accent-accent"
              />
              <span>
                {tr(
                  "Also count coins that were sent here as bought that day ({0})",
                  count(tr, past.received.length, "time")
                )}
                <span className="block text-sm text-mute">
                  {tr(
                    "Leave this off for coins you bought on an exchange and import from there, or they count twice."
                  )}
                </span>
              </span>
            </label>
          )}
          {past && past.moves.length > 0 && <FoundMoves moves={past.moves} />}
          {past && past.unread.length > 0 && (
            <Notice tone="warning">
              {tr(
                "{0} couldn't be read just now, so what happened there isn't in this list. Try again later.",
                tr.list(past.unread)
              )}
            </Notice>
          )}
          {past?.staking && (
            <p className="text-sm text-mute">
              {past.staking.isUnread
                ? tr("What your staked SOL earned couldn't be read just now. Try again later.")
                : tr(
                    "Rewards for staked SOL are added up about once a month, at that month's usual price. If you put SOL in or took it out in between, the amount is an estimate."
                  )}
              {past.staking.since && ` ${tr("They go back to {0}.", tr.day(past.staking.since))}`}
            </p>
          )}
          {past?.since && (
            <p className="text-sm text-mute">
              {tr(
                "This wallet has done a lot, so Folioheron only looked back to {0}.",
                tr.day(past.since)
              )}
            </p>
          )}
        </>
      )}
      {!found && !wallet && (
        <div className="space-y-3 text-soft">
          <p>{tr("Choose a CSV or Excel file from:")}</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <b className="font-semibold text-ink">{tr("Coinbase:")}</b>{" "}
              {tr("your transaction history, under Statements or Documents.")}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("Binance:")}</b>{" "}
              {tr(
                "Trade History, under Spot Order. Convert history works too. For rewards, also choose the Transaction History."
              )}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("Kraken:")}</b>{" "}
              {tr(
                "an export of your Ledgers, under Documents. It has everything in it, so you don't need the Trades as well."
              )}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("Crypto.com app:")}</b>{" "}
              {tr(
                "the transactions of your crypto wallet, with the export button in your transaction history."
              )}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("Gemini:")}</b>{" "}
              {tr(
                "the Exchange Transaction History, on the website under Settings, Statements and History. Choose it just as you downloaded it."
              )}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("OKX:")}</b>{" "}
              {tr(
                "the Trading history, on the website under Assets, Order center. For deposits and rewards, also the Funding history."
              )}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("Bybit:")}</b>{" "}
              {tr(
                "the Transaction Log of your Unified Trading Account, on the website under Account, Data Export. For deposits and rewards, also that of your Funding Account."
              )}
            </li>
            <li>
              <b className="font-semibold text-ink">{tr("Anywhere else:")}</b>{" "}
              {tr(
                "a table with the columns Date (like 2026-03-14), Type (Buy, Sell or Reward), Coin (like BTC), Amount and Total in dollars."
              )}
            </li>
          </ul>
          <p className="text-mute">
            {tr(
              "The file stays on your device. Only the purchases, sales, rewards, deposits and withdrawals of coins in it are sent to Folioheron, without names or addresses."
            )}
          </p>
        </div>
      )}
      {!wallet && (
        <label
          className={`${found ? secondaryButton : primaryButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent`}
        >
          {read.isPending
            ? tr("Reading...")
            : found
              ? tr("Choose another file")
              : tr("Choose a file")}
          <input
            type="file"
            accept=".csv,.tsv,.txt,.xlsx,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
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
      )}
      {found && coins.length > 0 && (
        <fieldset disabled={save.isPending}>
          <legend className="mb-1 text-soft">
            {tr("Found in {0}. Check that these are the right coins:", found.file.source)}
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
                    <span className="block text-sm text-mute">{describe(tr, coin)}</span>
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
      {found && coins.length === 0 && ways.length === 0 && (
        <Notice tone="info">
          {found.answer.known > 0
            ? tr("Everything found is already here.")
            : wallet
              ? isBitcoin
                ? past!.received.length > 0
                  ? tr("Tick the box above to count what came in.")
                  : tr("No coins came in from outside your wallets.")
                : tr("No swaps found.")
              : tr("Nothing in this file can be added.")}
        </Notice>
      )}
      {found && (
        <div className="space-y-2 text-sm text-mute">
          {found.answer.known > 0 && coins.length > 0 && (
            <p>
              {tr(
                "{0} already here and left out.",
                count(tr, found.answer.known, "trade is", "trades are")
              )}
            </p>
          )}
          {sum("estimated") > 0 && (
            <p>
              {tr(
                "There are no dollar amounts for {0}. Folioheron uses what the coin cost that day, so check those if you need them to the cent.",
                count(tr, sum("estimated"), "trade")
              )}
            </p>
          )}
          {left.length > 0 && (
            <details>
              <summary className="cursor-pointer rounded text-soft">
                {tr("What is left out")}
              </summary>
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
      {!wallet && coins.length > 0 && (
        <fieldset disabled={save.isPending}>
          <legend className="mb-1 font-medium text-ink">
            {tr("Does Folioheron already count these coins in what you have?")}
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
              {tr("To have them counted, make a portfolio that isn't synced first.")}
            </p>
          )}
        </fieldset>
      )}
      {!wallet && coins.length > 0 && (
        <PlaceField
          label={tr("Which wallet or exchange is the file from?")}
          usual={typed.find((p) => p.id === target?.portfolioId)?.name}
          value={place}
          onChange={setPlace}
        />
      )}
      {ways.length > 0 && (
        <fieldset disabled={save.isPending} className="space-y-4 rounded-2xl bg-raised/50 p-4">
          <legend className="sr-only">{tr("Coins that went in or out")}</legend>
          <p>
            {tr(
              "Coins also went in or out of {0} {1}. That isn't buying or selling, but the tax report is more exact when it knows where they went. Leave empty what you don't know, or what you gave to someone else.",
              own,
              count(tr, ways.length, "time")
            )}
          </p>
          {ways.length > received && (
            <PlaceField
              label={tr(
                "Where did you send them? ({0})",
                count(tr, ways.length - received, "time")
              )}
              hint={tr(
                "Your own wallet or exchange. It counts for all of them, so leave it empty if there were several."
              )}
              value={wentTo}
              onChange={setWentTo}
            />
          )}
          {received > 0 && (
            <PlaceField
              label={tr("Where did they come from? ({0})", count(tr, received, "time"))}
              hint={tr(
                "Your own wallet or exchange. It counts for all of them, so leave it empty if there were several."
              )}
              value={cameFrom}
              onChange={setCameFrom}
            />
          )}
        </fieldset>
      )}
      {error && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      <div className="flex flex-wrap gap-2">
        {coins.length + ways.length > 0 && (
          <button
            onClick={() => save.mutate()}
            disabled={
              chosen.length + moves.length === 0 ||
              (chosen.length > 0 && !target) ||
              save.isPending ||
              read.isPending
            }
            className={primaryButton}
          >
            {save.isPending
              ? tr("Adding...")
              : tr(
                  "Add {0}",
                  describe(tr, {
                    purchases: sum("purchases"),
                    sales: sum("sales"),
                    rewards: sum("rewards"),
                    moves: moves.length,
                  }) || tr("nothing")
                )}
          </button>
        )}
        <button onClick={onClose} className={secondaryButton}>
          {tr("Cancel")}
        </button>
      </div>
    </div>
  );
}

/**
 * A button that brings in purchases and sales from an exchange's file, or from what a wallet did,
 * and can take them back.
 */
export function ImportTrades({ wallet }: { wallet?: PastWallet }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(NOTHING_ADDED);
  const { oversold } = added;
  const total = added.trades.length + added.moves.length;
  const undo = useMutation({
    mutationFn: async () => {
      if (added.moves.length > 0) await api("/api/moves", "DELETE", { ids: added.moves });
      if (added.trades.length > 0) await api("/api/purchases", "DELETE", { ids: added.trades });
    },
    onSuccess: async () => {
      setAdded(NOTHING_ADDED);
      await refreshHoldings(queryClient);
    },
  });
  return (
    <>
      <button onClick={() => setOpen(true)} className={wallet ? secondaryButton : primaryButton}>
        {!wallet && <Icon name="plus" />}
        {wallet ? tr("Find purchases") : tr("Import from a file")}
      </button>
      {total > 0 && (
        <button onClick={() => undo.mutate()} disabled={undo.isPending} className={secondaryButton}>
          {tr("Undo adding {0}", total.toLocaleString("en-US"))}
        </button>
      )}
      {oversold.length > 0 && (
        <Notice tone="info">
          {tr(
            "The file sells more {0} than it buys, so you have none of {1} left there.",
            oversold.join(", "),
            oversold.length === 1 ? tr("it") : tr("them")
          )}
        </Notice>
      )}
      {undo.error && <Notice tone="error">{tr.any(errorMessage(undo.error))}</Notice>}
      {open && (
        <Dialog
          title={wallet ? tr("Purchases in {0}", wallet.name) : tr("Import purchases and sales")}
          onClose={() => setOpen(false)}
        >
          <ImportForm
            wallet={wallet}
            onSaved={(all) => {
              setAdded(all);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        </Dialog>
      )}
    </>
  );
}
