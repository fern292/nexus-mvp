"use client";

import { useTr } from "@/components/Language";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { TokenMark } from "@/components/icons";
import { DangerNote, useDanger } from "@/components/CoinSafety";
import { PurchaseFields } from "@/components/PurchaseFields";
import { cardClass, inputClass, Notice, primaryButton, secondaryButton } from "@/components/ui";
import { api, errorMessage, type FoundToken, refreshHoldings } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";

/** Wait until typing pauses, so a word is one search and not one per letter. */
function useSettled(value: string, ms = 250) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

/** Symbols aren't unique, so every result says which token it is. */
const identity = (token: FoundToken) =>
  token.contract.startsWith("0x")
    ? formatAddress(token.contract)
    : token.contract === "native"
      ? "Ethereum's own coin"
      : "Its own network";

const warning = (token: FoundToken) =>
  token.looksLike
    ? `Not ${token.looksLike}. This is a different token that uses the same name or symbol.`
    : "Not on the list of checked tokens. Make sure the address is the one you mean.";

export function TokenDetails({ token }: { token: FoundToken }) {
  const tr = useTr();
  return (
    <>
      <TokenMark contract={token.contract} />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-medium text-ink">
          {token.name || token.symbol || tr("Unnamed token")}
        </span>
        <span className="block truncate text-sm text-mute">
          {token.symbol} · {tr.any(identity(token))}
        </span>
        {!token.listed && (
          <span className="mt-1 block text-sm text-warn">{tr.any(warning(token))}</span>
        )}
      </span>
      <span className="shrink-0 text-[0.9375rem] tabular-nums text-soft">
        {token.priceUsd === null ? tr("No price") : tr.price(token.priceUsd)}
      </span>
    </>
  );
}

const MAX_HELD = 5;

/**
 * Find one token by name, symbol or address. Before anything is typed, and above what the search
 * finds, it offers the ones in `held`.
 */
export function TokenPicker({
  label,
  held = [],
  onPick,
}: {
  label: string;
  held?: FoundToken[];
  onPick: (token: FoundToken) => void;
}) {
  const tr = useTr();
  const [query, setQuery] = useState("");
  const text = useSettled(query.trim());
  const isAddress = /^0x/i.test(text);
  const isWhole = !isAddress || text.length === 42;

  const search = useQuery({
    queryKey: ["/api/tokens", text],
    queryFn: () => api<{ data: FoundToken[] }>(`/api/tokens?q=${encodeURIComponent(text)}`),
    enabled: text !== "" && isWhole,
  });

  const typed = query.trim().toLowerCase();
  const own = held
    .filter((t) => [t.name, t.symbol, t.contract].some((v) => v.toLowerCase().includes(typed)))
    .slice(0, MAX_HELD);
  const found = typed === "" ? [] : (search.data?.data ?? []);
  const shown = [...own, ...found.filter((t) => !own.some((o) => o.contract === t.contract))];

  return (
    <div className="space-y-3">
      <input
        type="search"
        aria-label={label}
        placeholder={tr("Name, symbol or contract address")}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        // Inside a form, Enter would send it before a token is picked.
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        className={inputClass}
      />
      {shown.length > 0 && (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {shown.map((token) => (
            <li key={token.contract}>
              <button
                type="button"
                onClick={() => onPick(token)}
                className="flex w-full items-center gap-3 px-3 py-2.5 first:rounded-t-xl last:rounded-b-xl hover:bg-raised"
              >
                <TokenDetails token={token} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {typed === "" ? null : !isWhole ? (
        <p className="text-[0.9375rem] text-mute">
          {tr("Paste the whole address, all 42 characters.")}
        </p>
      ) : search.error ? (
        <Notice tone="error">{tr.any(errorMessage(search.error))}</Notice>
      ) : !search.data ? (
        <p className="text-[0.9375rem] text-mute">{tr("Searching...")}</p>
      ) : shown.length === 0 ? (
        <p className="text-[0.9375rem] text-mute">
          {isAddress
            ? tr("There's no token at that address on Ethereum.")
            : tr("Nothing by that name. Paste a contract address to find any token on Ethereum.")}
        </p>
      ) : null}
    </div>
  );
}

/** Search for a token, pick it, and say how much of it this portfolio holds. */
export function AddToken({ portfolioId }: { portfolioId: string }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const [token, setToken] = useState<FoundToken | null>(null);
  const [amount, setAmount] = useState("");
  const [day, setDay] = useState("");
  const [paid, setPaid] = useState("");
  const clear = () => {
    setAmount("");
    setDay("");
    setPaid("");
  };

  const danger = useDanger(token?.contract);
  const add = useMutation({
    mutationFn: () =>
      api(`/api/portfolios/${portfolioId}/tokens`, "POST", {
        contract: token!.contract,
        amount,
        boughtOn: day,
        paidUsd: paid,
      }),
    onSuccess: async () => {
      setToken(null);
      clear();
      await refreshHoldings(queryClient);
    },
  });

  const pick = (found: FoundToken | null) => {
    add.reset();
    clear();
    setToken(found);
  };
  const worth = token?.priceUsd != null && Number(amount) > 0 ? Number(amount) * token.priceUsd : 0;

  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <h2 className="text-lg font-semibold text-ink">{tr("Add a token")}</h2>
      {token ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate();
          }}
          className="space-y-3"
        >
          <div className="flex items-center gap-3">
            <TokenDetails token={token} />
          </div>
          {danger && <DangerNote signs={danger} />}
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor={`${portfolioId}-amount`}
                className="mb-2 block text-[0.9375rem] font-medium text-soft"
              >
                {tr("Amount of {0}", token.symbol || tr("this token"))}
              </label>
              <input
                id={`${portfolioId}-amount`}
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
                <p className="mt-2 text-sm text-mute">{tr("Worth {0} now", tr.price(worth))}</p>
              )}
            </div>
            <PurchaseFields
              symbol={token.symbol}
              contract={token.contract}
              coinKey={token.contract}
              amount={amount}
              day={day}
              paid={paid}
              onDay={setDay}
              onPaid={setPaid}
              isOptional
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={add.isPending} className={primaryButton}>
              {add.isPending ? tr("Adding...") : tr("Add token")}
            </button>
            <button type="button" onClick={() => pick(null)} className={secondaryButton}>
              {tr("Pick another")}
            </button>
          </div>
          {add.error && <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>}
        </form>
      ) : (
        <TokenPicker label={tr("Find a token to add")} onPick={pick} />
      )}
    </section>
  );
}
