"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { TokenIcon } from "@/components/HoldingsTable";
import { cardClass, inputClass, Notice, primaryButton, secondaryButton } from "@/components/ui";
import { api, errorMessage, type FoundToken } from "@/lib/client-api";
import { formatAddress, formatUsd } from "@/lib/format";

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

function TokenDetails({ token }: { token: FoundToken }) {
  return (
    <>
      <TokenIcon symbol={token.symbol} />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-medium text-white">
          {token.name || token.symbol || "Unnamed token"}
        </span>
        <span className="block truncate text-xs text-gray-400">
          {token.symbol} · {identity(token)}
        </span>
        {!token.listed && (
          <span className="mt-1 block text-xs text-amber-300">{warning(token)}</span>
        )}
      </span>
      <span className="shrink-0 text-sm tabular-nums text-gray-300">
        {token.priceUsd === null ? "No price" : formatUsd(token.priceUsd)}
      </span>
    </>
  );
}

/** Search for a token, pick it, and say how much of it this portfolio holds. */
export function AddToken({ portfolioId }: { portfolioId: string }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [query, setQuery] = useState("");
  const [token, setToken] = useState<FoundToken | null>(null);
  const [amount, setAmount] = useState("");
  const text = useSettled(query.trim());
  const isAddress = /^0x/i.test(text);
  const isWhole = !isAddress || text.length === 42;

  const search = useQuery({
    queryKey: ["/api/tokens", text],
    queryFn: () => api<{ data: FoundToken[] }>(`/api/tokens?q=${encodeURIComponent(text)}`),
    enabled: text !== "" && isWhole && !token,
  });
  const add = useMutation({
    mutationFn: () =>
      api(`/api/portfolios/${portfolioId}/tokens`, "POST", { contract: token!.contract, amount }),
    onSuccess: async () => {
      setToken(null);
      setQuery("");
      setAmount("");
      await queryClient.invalidateQueries();
    },
  });

  const pick = (found: FoundToken | null) => {
    add.reset();
    setAmount("");
    setToken(found);
  };
  const worth = token?.priceUsd != null && Number(amount) > 0 ? Number(amount) * token.priceUsd : 0;

  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <h2 className="font-semibold text-white">Add a token</h2>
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
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              aria-label={`Amount of ${token.symbol || "this token"}`}
              placeholder="Amount, like 1.5"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`${inputClass} sm:flex-1`}
            />
            <div className="flex gap-2">
              <button type="submit" disabled={add.isPending} className={primaryButton}>
                {add.isPending ? "Adding..." : "Add token"}
              </button>
              <button type="button" onClick={() => pick(null)} className={secondaryButton}>
                Pick another
              </button>
            </div>
          </div>
          {worth > 0 && <p className="text-xs text-gray-400">Worth {formatUsd(worth)} now</p>}
          {add.error && <Notice tone="error">{errorMessage(add.error)}</Notice>}
        </form>
      ) : (
        <>
          <input
            type="search"
            aria-label="Find a token to add"
            placeholder="Name, symbol or contract address"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={inputClass}
          />
          {query.trim() === "" ? null : !isWhole ? (
            <p className="text-sm text-gray-400">Paste the whole address, all 42 characters.</p>
          ) : search.error ? (
            <Notice tone="error">{errorMessage(search.error)}</Notice>
          ) : !search.data ? (
            <p className="text-sm text-gray-400">Searching...</p>
          ) : search.data.data.length === 0 ? (
            <p className="text-sm text-gray-400">
              {session?.user.isDemo
                ? "The demo only has a few sample tokens. Try BTC, ETH or ENJ."
                : isAddress
                  ? "There's no token at that address on Ethereum."
                  : "Nothing by that name. Paste a contract address to find any token on Ethereum."}
            </p>
          ) : (
            <ul className="divide-y divide-gray-800/70 rounded-lg border border-gray-800">
              {search.data.data.map((found) => (
                <li key={found.contract}>
                  <button
                    type="button"
                    onClick={() => pick(found)}
                    className="flex w-full items-center gap-3 px-3 py-2.5 hover:bg-gray-800"
                  >
                    <TokenDetails token={found} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
