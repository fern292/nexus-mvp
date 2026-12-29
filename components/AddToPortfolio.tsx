"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState } from "react";
import { Icon, TokenMark } from "@/components/icons";
import { DangerNote, useDanger } from "@/components/CoinSafety";
import { PurchaseFields } from "@/components/PurchaseFields";
import { Select } from "@/components/PortfolioPicker";
import { inputClass, Notice, primaryButton, secondaryButton } from "@/components/ui";
import { api, errorMessage, type MarketCoin, refreshHoldings } from "@/lib/client-api";
import { usePortfolio } from "@/lib/use-portfolio";

const NEW = "new";

/** Say how much of a coin someone has, and in which portfolio it goes. */
export function AddToPortfolio({
  coin,
  onClose,
  onAdded,
}: {
  coin: MarketCoin;
  onClose: () => void;
  onAdded: (portfolio: string) => void;
}) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const { portfolios } = usePortfolio();
  // A synced portfolio shows what its wallets hold, so nothing can be typed into it.
  const typed = portfolios?.filter((p) => !p.isSynced) ?? [];
  const [chosen, setChosen] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [day, setDay] = useState("");
  const [paid, setPaid] = useState("");
  const target = chosen || typed[0]?.id || NEW;

  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const close = () => {
    // Closing it before it is taken away is what gives focus back.
    dialog.current?.close();
    onClose();
  };
  useEffect(() => dialog.current?.showModal(), []);

  const danger = useDanger(coin.contract);
  const add = useMutation({
    mutationFn: async () => {
      let portfolio = typed.find((p) => p.id === target) as
        { id: string; name: string } | undefined;
      if (!portfolio) {
        const created = await api<{ data: { id: string; name: string } }>(
          "/api/portfolios",
          "POST",
          { name }
        );
        portfolio = created.data;
        // It is there now, also when adding the coin fails. A second try then goes in it.
        await queryClient.invalidateQueries({ queryKey: ["/api/portfolios"] });
        setChosen(portfolio.id);
      }
      await api(`/api/portfolios/${portfolio.id}/tokens`, "POST", {
        contract: coin.contract,
        amount,
        boughtOn: day,
        paidUsd: paid,
      });
      return portfolio.name;
    },
    onSuccess: async (portfolio) => {
      await refreshHoldings(queryClient);
      onAdded(portfolio);
      close();
    },
  });
  const worth = coin.price !== null && Number(amount) > 0 ? Number(amount) * coin.price : 0;
  const label = "mb-2 block text-[0.9375rem] font-medium text-soft";

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === dialog.current && close()}
      className="w-[calc(100%-2rem)] max-w-md rounded-3xl bg-panel p-0 text-left text-ink backdrop:bg-rail/80 backdrop:backdrop-blur-sm"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add.mutate();
        }}
        className="space-y-5 p-6"
      >
        <div className="flex items-center gap-3">
          <TokenMark contract={coin.contract} coinId={coin.id} />
          <h2 id={`${id}-title`} className="min-w-0 flex-1 text-xl font-semibold">
            {tr("Add {0}", coin.name)}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={tr("Close")}
            className="rounded-xl p-2 hover:bg-raised"
          >
            <Icon name="close" />
          </button>
        </div>
        {danger && <DangerNote signs={danger} />}
        <div>
          <label htmlFor={`${id}-amount`} className={label}>
            {tr("How much {0} do you have?", coin.symbol)}
          </label>
          <input
            id={`${id}-amount`}
            placeholder={tr("Amount, like 1.5")}
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={inputClass}
          />
          {worth > 0 && (
            <p className="mt-1 text-sm text-mute">{tr("Worth {0} now", tr.price(worth))}</p>
          )}
        </div>
        <PurchaseFields
          symbol={coin.symbol}
          contract={coin.contract}
          coinKey={coin.id ?? coin.contract}
          amount={amount}
          day={day}
          paid={paid}
          onDay={setDay}
          onPaid={setPaid}
          isOptional
        />
        {typed.length > 0 && (
          <div>
            <label htmlFor={`${id}-portfolio`} className={label}>
              {tr("Portfolio")}
            </label>
            <Select
              id={`${id}-portfolio`}
              value={target}
              onChange={(e) => setChosen(e.target.value)}
              className="w-full"
            >
              {typed.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
              <option value={NEW}>{tr("A new portfolio")}</option>
            </Select>
          </div>
        )}
        {target === NEW && (
          <div>
            <label htmlFor={`${id}-name`} className={label}>
              {tr("Name of the new portfolio")}
            </label>
            <input
              id={`${id}-name`}
              placeholder={tr("Name, like Long term")}
              autoComplete="off"
              required
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
            {typed.length === 0 && (
              <p className="mt-1 text-sm text-mute">
                {tr(
                  "Your synced portfolios only show what is in your wallets, so this goes in one you keep by hand."
                )}
              </p>
            )}
          </div>
        )}
        {add.error && <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>}
        <div className="flex gap-2">
          <button type="submit" disabled={add.isPending || !portfolios} className={primaryButton}>
            {add.isPending ? tr("Adding...") : tr("Add to portfolio")}
          </button>
          <button type="button" onClick={close} className={secondaryButton}>
            {tr("Cancel")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
