"use client";

import { useId, useState } from "react";
import { CoinChooser } from "@/components/CoinChooser";
import { CurrencySelect } from "@/components/CurrencyChoice";
import { Dialog } from "@/components/Dialog";
import { TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { inputClass } from "@/components/ui";
import { isAmount } from "@/lib/had-bought";
import type { SinceAnswer } from "@/lib/past-price";
import { readNumber } from "@/lib/typed-number";

export const askLabel = "mb-2 block text-[0.9375rem] font-medium text-soft";

/** The coin a question about the past is about, and a way to pick another. */
export function CoinField({
  coin,
  label,
  except = coin?.contract,
  onPick,
}: {
  coin: SinceAnswer["coin"] | undefined;
  /** Where the page asks for more than one. */
  label?: string;
  /** The contract of one that can't be picked. */
  except?: string;
  onPick: (coin: string) => void;
}) {
  const tr = useTr();
  const id = useId();
  const [isPicking, setPicking] = useState(false);
  return (
    <div>
      <span id={id} className={askLabel}>
        {label ?? tr("Coin")}
      </span>
      <button
        onClick={() => setPicking(true)}
        aria-describedby={id}
        className={`${inputClass} flex items-center gap-2 text-left`}
      >
        {coin && <TokenMark contract={coin.contract} coinId={coin.id} className="h-6 w-6" />}
        <span className="min-w-0 flex-1 truncate">{coin?.name ?? "…"}</span>
        <span className="text-accent">{tr("Change")}</span>
      </button>
      {isPicking && (
        <Dialog title={tr("Choose a coin")} onClose={() => setPicking(false)}>
          <CoinChooser
            except={except}
            onPick={(picked) => {
              setPicking(false);
              onPick(picked.id ?? picked.contract);
            }}
          />
        </Dialog>
      )}
    </div>
  );
}

/** A number that is kept as it was typed. */
export function NumberField({
  label,
  text,
  isRight,
  onType,
}: {
  label: string;
  text: string;
  isRight: boolean;
  onType: (text: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={askLabel}>
        {label}
      </label>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        maxLength={30}
        value={text}
        aria-invalid={!isRight}
        onChange={(e) => onType(e.target.value)}
        className={inputClass}
      />
    </div>
  );
}

/** How much was bought for, and in which currency. The text is kept as it was typed. */
export function MoneyFields({
  label,
  code,
  text,
  onType,
  onAsk,
}: {
  label: string;
  code: string;
  text: string;
  onType: (text: string) => void;
  onAsk: (change: { amount?: number; code?: string }) => void;
}) {
  const tr = useTr();
  const id = useId();
  return (
    <>
      <div>
        <label htmlFor={id} className={askLabel}>
          {label}
        </label>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          maxLength={30}
          value={text}
          aria-invalid={!isAmount(readNumber(text))}
          onChange={(e) => {
            onType(e.target.value);
            const amount = readNumber(e.target.value);
            if (isAmount(amount)) onAsk({ amount });
          }}
          className={inputClass}
        />
      </div>
      <div>
        <span className={askLabel} aria-hidden>
          {tr("Currency")}
        </span>
        <CurrencySelect
          label={tr("Currency")}
          value={code}
          onChoose={(next) => onAsk({ code: next })}
          className="w-full"
        />
      </div>
    </>
  );
}
