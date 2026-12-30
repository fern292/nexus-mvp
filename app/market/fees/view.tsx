"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Icon, TokenMark } from "@/components/icons";
import { useTr } from "@/components/Language";
import { ShareLink } from "@/components/ShareLink";
import { cardClass, linkClass, Notice, PageHeader, Skeleton } from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { NETWORK_FEES, type NetworkFee, type NetworkFees } from "@/lib/fee-list";
import { digitsOf, formatAmount } from "@/lib/format";
import type { Tr } from "@/lib/language";

/** Fees are often a tiny part of a cent, which nobody needs to know exactly. */
function money(tr: Tr, usd: number): string {
  const { code, perUsd } = tr.currency;
  const smallest = 10 ** -digitsOf(code);
  return usd * perUsd < smallest ? tr("Less than {0}", tr.price(smallest / perUsd)) : tr.price(usd);
}

function Cost({ fee, amount }: { fee: NetworkFee; amount: number | null }) {
  const tr = useTr();
  if (amount === null) return <span className="text-mute">{tr("Not known just now")}</span>;
  return (
    <>
      <span className="block font-mono tabular-nums">
        {fee.price === null ? "—" : money(tr, amount * fee.price)}
      </span>
      <span className="block text-sm text-mute">
        {formatAmount(amount)} {fee.symbol}
      </span>
    </>
  );
}

export function FeesView() {
  const tr = useTr();
  const { data: session } = useSession();
  const { data: fees, error } = useApi<NetworkFees>("/api/market/fees");
  const cell = "px-3 py-3 text-right align-top sm:px-5";
  return (
    <div className="space-y-5">
      <Link href="/market" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Market Watch")}
      </Link>
      <PageHeader
        title={tr("What does it cost to send right now?")}
        subtitle={tr("Network fees side by side, the cheapest first")}
      >
        <ShareLink path={NETWORK_FEES} title={tr("What does it cost to send right now?")} />
      </PageHeader>
      {error && !fees && <Notice tone="error">{tr.any(errorMessage(error))}</Notice>}
      {!fees && !error && <Skeleton className="h-[36rem]" />}
      {fees && (
        <section className={`${cardClass} py-2`}>
          <table className="w-full text-[0.9375rem]">
            <caption className="sr-only">
              {tr("Network fees side by side, the cheapest first")}
            </caption>
            <thead>
              <tr className="text-sm text-mute">
                <th scope="col" className="px-3 py-3 text-left font-medium sm:px-5">
                  {tr("Network")}
                </th>
                <th scope="col" className={`${cell} font-medium`}>
                  {tr("Sending its own coin")}
                </th>
                <th scope="col" className={`${cell} font-medium`}>
                  {tr("Sending a stablecoin")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {fees.data.map((fee) => (
                <tr key={fee.name}>
                  <th scope="row" className="px-3 py-3 text-left font-normal sm:px-5">
                    <span className="flex items-center gap-3">
                      <TokenMark
                        contract={fee.contract}
                        coinId={fee.coinId}
                        className="hidden h-9 w-9 sm:block"
                      />
                      <span>
                        <span className="block font-semibold">{fee.name}</span>
                        <span className="block text-sm text-mute">
                          {tr("Paid in {0}", fee.symbol)}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className={cell}>
                    <Cost fee={fee} amount={fee.coin} />
                  </td>
                  <td className={cell}>
                    {fee.hasTokens ? (
                      <Cost fee={fee} amount={fee.token} />
                    ) : (
                      <span className="text-mute">{tr("Not possible")}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-3 py-3 text-sm text-mute sm:px-5" suppressHydrationWarning>
            {tr("Read from the networks themselves {0}.", tr.ago(new Date(fees.fetchedAt)))}{" "}
            {tr("These are estimates. Your wallet shows the exact fee before you agree to it.")}
          </p>
        </section>
      )}
      <section className={`${cardClass} p-5 text-[0.9375rem] sm:p-6`}>
        <h2 className="mb-3 text-lg font-medium">{tr("Before you send")}</h2>
        <ul className="list-disc space-y-2 pl-5 text-soft marker:text-accent">
          <li>
            {tr(
              "Cheap only helps if it arrives. Send on a network that the other side says they accept, or your coins can be lost."
            )}
          </li>
          <li>
            {tr(
              "Keep a little of the network's own coin in your wallet. Without it you can't send anything there."
            )}
          </li>
          <li>
            {tr(
              "Taking coins out of an exchange costs what the exchange asks, which is often more than this."
            )}
          </li>
          <li>{tr("Swapping coins or using an app usually costs several times as much.")}</li>
          <li>
            {tr(
              "On Solana, sending a token to someone who never had it costs about 0.002 SOL more, to make room for it."
            )}
          </li>
        </ul>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/guides/what-are-network-fees" className={linkClass}>
            {tr("What are network fees?")}
          </Link>
          <Link href="/alerts" className={linkClass}>
            {tr("Get an alert when sending gets cheap")}
          </Link>
          {session && (
            <Link href="/portfolio/fees" className={linkClass}>
              {tr("What you paid in fees so far")}
            </Link>
          )}
        </p>
      </section>
    </div>
  );
}
