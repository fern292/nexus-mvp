"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { askLabel, NumberField } from "@/components/AskFields";
import { Dialog } from "@/components/Dialog";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { Select } from "@/components/PortfolioPicker";
import {
  cardClass,
  dangerButton,
  inputClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  primaryButton,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import type { HeldCost } from "@/lib/buy-more";
import {
  type Child,
  leftOf,
  MAX_CHILDREN,
  MAX_NICKNAME,
  MAX_SHARES,
  type Share,
  tooMuch,
  worthOf,
} from "@/lib/children";
import { errorMessage, useApi } from "@/lib/client-api";
import { FAMILY_SHEET } from "@/lib/family-sheet";
import { localDay } from "@/lib/format";
import { plainNumber } from "@/lib/profit";
import type { HeldCoin } from "@/lib/sell-plan";
import { readNumber } from "@/lib/typed-number";
import { useChildren } from "@/lib/use-children";

function AddChild({ onAdd }: { onAdd: (nickname: string) => void }) {
  const tr = useTr();
  const id = useId();
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim());
        setText("");
      }}
      className={`${cardClass} space-y-3 p-5 sm:p-6`}
    >
      <label htmlFor={id} className={askLabel}>
        {tr("Nickname of a child")}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          value={text}
          maxLength={MAX_NICKNAME}
          autoComplete="off"
          placeholder={tr("Such as Bean or Little Star")}
          onChange={(e) => setText(e.target.value)}
          className={`${inputClass} sm:flex-1`}
        />
        <button type="submit" disabled={!text.trim()} className={primaryButton}>
          {tr("Add child")}
        </button>
      </div>
      <p className="flex items-start gap-2 text-sm text-mute">
        <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
        {tr("This stays in this browser and isn't sent to Folioheron.")}
      </p>
    </form>
  );
}

function SetAside({
  child,
  left,
  onSave,
  onClose,
}: {
  child: Child;
  left: HeldCoin[];
  onSave: (share: Share) => void;
  onClose: () => void;
}) {
  const tr = useTr();
  const id = useId();
  const [contract, setContract] = useState(left[0].coin.contract);
  const [text, setText] = useState("");
  const own = left.find((l) => l.coin.contract === contract) ?? left[0];
  const symbol = own.coin.symbol || own.coin.name;
  const amount = readNumber(text);
  // Rounding when "All" is written in the field may add a speck.
  const isTooMuch = amount > own.amount * 1.000001;
  const isRight = amount > 0 && !isTooMuch;
  return (
    <Dialog title={tr("Set coins aside for {0}", child.nickname)} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!isRight) return;
          onSave({
            id: crypto.randomUUID(),
            coin: own.coin,
            amount,
            thenUsd: amount * own.priceUsd,
            day: localDay(new Date()),
          });
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor={id} className={askLabel}>
            {tr("Coin")}
          </label>
          <Select
            id={id}
            className="w-full"
            value={own.coin.contract}
            onChange={(e) => {
              setContract(e.target.value);
              setText("");
            }}
          >
            {left.map(({ coin }) => (
              <option key={coin.contract} value={coin.contract}>
                {coin.name}
              </option>
            ))}
          </Select>
        </div>
        <NumberField
          label={tr("How many {0}", symbol)}
          text={text}
          isRight={text === "" || isRight}
          onType={setText}
        />
        <p aria-live="polite" className={isTooMuch ? "text-loss" : "text-mute"}>
          {isTooMuch
            ? tr("You only have {0} left to set aside.", `${tr.amount(own.amount)} ${symbol}`)
            : isRight
              ? tr("Worth {0} today", tr.usd(amount * own.priceUsd))
              : tr("{0} left to set aside", `${tr.amount(own.amount)} ${symbol}`)}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={!isRight} className={primaryButton}>
            {tr("Set aside")}
          </button>
          {!tr.isHidden && (
            <button
              type="button"
              onClick={() => setText(plainNumber(own.amount))}
              className={secondaryButton}
            >
              {tr("All that is left")}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  );
}

function ChildCard({
  child,
  held,
  canAdd,
  onAdd,
  onChange,
  onRemove,
}: {
  child: Child;
  held: HeldCoin[];
  canAdd: boolean;
  onAdd: () => void;
  onChange: (child: Child) => void;
  onRemove: () => void;
}) {
  const tr = useTr();
  const { rows, thenUsd, nowUsd } = worthOf(child, held);
  const change = nowUsd - thenUsd;
  return (
    <section aria-label={child.nickname} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          <h2 className="break-words text-2xl font-semibold">{child.nickname}</h2>
          {rows.length > 0 && (
            <p className="text-[0.9375rem] text-mute">
              {tr("Worth {0} on the days you set it aside", tr.usd(thenUsd))}
            </p>
          )}
        </div>
        {rows.length > 0 && (
          <div className="sm:text-right">
            <p className="text-2xl font-semibold tabular-nums">{tr.usd(nowUsd)}</p>
            {/* Nothing has changed yet on the first day. */}
            {Math.abs(change) >= 0.005 && (
              <p className={`tabular-nums ${change < 0 ? "text-loss" : "text-gain"}`}>
                {tr.gain(change)}
              </p>
            )}
          </div>
        )}
      </div>
      {rows.length > 0 ? (
        <ul className="divide-y divide-line">
          {rows.map(({ share, nowUsd: now }) => (
            <li key={share.id} className="flex items-center gap-3 py-3">
              <TokenMark contract={share.coin.contract} coinId={share.coin.id} />
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">
                  {tr.amount(share.amount)} {share.coin.symbol || share.coin.name}
                </p>
                <p className="text-sm text-mute">{tr("Since {0}", tr.day(share.day))}</p>
              </div>
              <p className="text-right tabular-nums">
                {now === null ? (
                  <span className="text-sm text-mute">{tr("Not in your portfolio")}</span>
                ) : (
                  tr.usd(now)
                )}
              </p>
              <button
                onClick={() =>
                  onChange({ ...child, shares: child.shares.filter((s) => s.id !== share.id) })
                }
                aria-label={tr("Take {0} back from {1}", share.coin.name, child.nickname)}
                className="rounded-lg p-2 text-mute hover:text-ink"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-mute">{tr("Nothing is set aside yet.")}</p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onAdd}
          disabled={!canAdd || child.shares.length >= MAX_SHARES}
          aria-label={tr("Set coins aside for {0}", child.nickname)}
          className={secondaryButton}
        >
          <Icon name="plus" />
          {tr("Set coins aside")}
        </button>
        <button
          onClick={onRemove}
          aria-label={tr("Remove {0}", child.nickname)}
          className={secondaryButton}
        >
          {tr("Remove")}
        </button>
      </div>
    </section>
  );
}

function Children({ held }: { held: HeldCoin[] }) {
  const tr = useTr();
  const [children, setChildren] = useChildren();
  const [adding, setAdding] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const left = leftOf(held, children);
  const change = (next: Child) => setChildren(children.map((c) => (c.id === next.id ? next : c)));
  const receiver = children.find((c) => c.id === adding);
  const leaving = children.find((c) => c.id === removing);
  return (
    <>
      {tooMuch(held, children).map(({ coin, amount, has }) => (
        <Notice key={coin.contract} tone="warning">
          {tr(
            "You set aside {0} {1}, but only have {2}. Take some back below.",
            tr.amount(amount),
            coin.symbol || coin.name,
            tr.amount(has)
          )}
        </Notice>
      ))}
      {children.map((child) => (
        <ChildCard
          key={child.id}
          child={child}
          held={held}
          canAdd={left.length > 0}
          onAdd={() => setAdding(child.id)}
          onChange={change}
          onRemove={() => setRemoving(child.id)}
        />
      ))}
      {children.length < MAX_CHILDREN && (
        <AddChild
          onAdd={(nickname) =>
            setChildren([...children, { id: crypto.randomUUID(), nickname, shares: [] }])
          }
        />
      )}
      {receiver && left.length > 0 && (
        <SetAside
          child={receiver}
          left={left}
          onSave={(share) => {
            change({ ...receiver, shares: [...receiver.shares, share] });
            setAdding(null);
          }}
          onClose={() => setAdding(null)}
        />
      )}
      {leaving && (
        <Dialog title={tr("Remove {0}?", leaving.nickname)} onClose={() => setRemoving(null)}>
          <div className="space-y-5">
            <p className="text-soft">
              {tr("What you set aside is forgotten. Your coins stay where they are.")}
            </p>
            <button
              onClick={() => {
                setChildren(children.filter((c) => c.id !== leaving.id));
                setRemoving(null);
              }}
              className={dangerButton}
            >
              {tr("Remove")}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}

/** Which of someone's coins are meant for which child. No coin moves, and no name leaves the browser. */
export function ChildrenView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: HeldCost[] }>("/api/buy-more");
  const held = data?.data;
  return (
    <div className="space-y-5">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Crypto for your children")}
        subtitle={tr("Set some of your coins aside for each child, and watch them grow")}
      />
      {error && !held ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !held ? (
        <Skeleton className="h-96" />
      ) : held.length === 0 ? (
        <p className={`${cardClass} p-6 text-mute`}>
          {tr("Add a coin to your portfolio first. Then you can set some of it aside.")}
        </p>
      ) : (
        <Children held={held} />
      )}
      <Panel title={tr("Good to know")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "This is a note to yourself. The coins stay in your wallet, still count in your total and still belong to you, also for your taxes."
            )}
          </li>
          <li>
            {tr(
              "It is only kept in this browser. You won't see it on another device, and it is gone if you clear your browser's data."
            )}
          </li>
          <li>
            {tr(
              "Really giving coins away can have to do with gift tax. Ask a tax adviser before you give a large amount."
            )}
          </li>
        </ul>
      </Panel>
      <p>
        <Link href={FAMILY_SHEET} className={linkClass}>
          {tr("A sheet for your family")}
        </Link>
      </p>
    </div>
  );
}
