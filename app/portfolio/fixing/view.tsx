"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import {
  cardClass,
  linkClass,
  Notice,
  PageHeader,
  Panel,
  secondaryButton,
  Skeleton,
} from "@/components/ui";
import { errorMessage, useApi } from "@/lib/client-api";
import { canBeRight, type Gap, type GapsAnswer } from "@/lib/gaps";
import type { Tr } from "@/lib/language";
import { changePath, findOldCoin } from "@/lib/old-coins";
import { WHERE_KEPT } from "@/lib/where-kept";

interface Fix {
  title: string;
  text: string;
  href: string;
  button: string;
}

/** What is wrong, why it matters, and where to put it right. */
function describe({ kind, coin, amount }: Gap, tr: Tr): Fix {
  const page = `/portfolio/${encodeURIComponent(coin.contract)}`;
  const some = `${tr.amount(amount)} ${coin.symbol}`;
  switch (kind) {
    case "cost":
      return {
        title: tr("What did your {0} cost?", coin.name),
        text: tr(
          "Nobody wrote down buying {0} of it. Until then your gain or loss leaves it out, and selling it would look like pure gain in a tax report.",
          some
        ),
        href: `${page}?add=purchase`,
        button: tr("Add the purchase"),
      };
    case "sold":
      return {
        title: tr("When did you buy the {0} you sold?", coin.name),
        text: tr(
          "You sold {0} more than you wrote down buying before it. Without that purchase the gain looks too high in a tax report.",
          some
        ),
        href: `${page}?add=purchase`,
        button: tr("Add the purchase"),
      };
    case "missing":
      return {
        title: tr("Where did your {0} go?", coin.name),
        text: tr(
          "Your purchases and sales leave {0} more than you have. Maybe you sold them, or they are in a place Folioheron doesn't know yet.",
          some
        ),
        href: page,
        button: tr("Say what happened"),
      };
    case "free":
      return {
        title: tr("Was your {0} really free?", coin.name),
        text: tr(
          "{0} is written down as bought for nothing. That is right for a gift. If you paid, change the purchase.",
          some
        ),
        href: page,
        button: tr("Look at the purchase"),
      };
  }
}

function FixCard({ fix, isSoft = false }: { fix: Fix; isSoft?: boolean }) {
  return (
    <li className={`${cardClass} flex gap-4 p-5`}>
      <Icon
        name={isSoft ? "help" : "warning"}
        className={`mt-0.5 h-6 w-6 shrink-0 ${isSoft ? "text-mute" : "text-warn"}`}
      />
      <div className="min-w-0 space-y-1">
        <h2 className="break-words text-lg font-medium">{fix.title}</h2>
        <p className="max-w-prose break-words text-[0.9375rem] text-soft">{fix.text}</p>
        <div className="pt-2">
          <Link
            href={fix.href}
            aria-label={`${fix.button}: ${fix.title}`}
            className={secondaryButton}
          >
            {fix.button}
          </Link>
        </div>
      </div>
    </li>
  );
}

function Fixes({ answer }: { answer: GapsAnswer }) {
  const tr = useTr();
  const { gaps, unsaid, old } = answer;
  const count = gaps.filter((g) => !canBeRight(g.kind)).length + (unsaid > 0 ? 1 : 0);
  const card = (gap: Gap) => (
    <FixCard
      key={`${gap.kind}-${gap.coin.contract}`}
      fix={describe(gap, tr)}
      isSoft={canBeRight(gap.kind)}
    />
  );
  return (
    <>
      <p className="flex items-center gap-2 text-lg">
        {count === 0 && <Icon name="check" className="h-6 w-6 shrink-0 text-gain" />}
        {count === 0
          ? tr("Nothing needs fixing. Your records are complete.")
          : count === 1
            ? tr("One thing needs fixing.")
            : tr("{0} things need fixing. What concerns the most money comes first.", count)}
      </p>
      <ul className="space-y-4">
        {gaps.filter((g) => !canBeRight(g.kind)).map(card)}
        {unsaid > 0 && (
          <FixCard
            fix={{
              title: tr("Who has the keys to your coins?"),
              text:
                unsaid === 1
                  ? tr(
                      "You haven't said that for one wallet or portfolio. It shows what you would lose if an exchange failed."
                    )
                  : tr(
                      "You haven't said that for {0} wallets or portfolios. It shows what you would lose if an exchange failed.",
                      unsaid
                    ),
              href: WHERE_KEPT,
              button: tr("Say where they are"),
            }}
          />
        )}
        {gaps.filter((g) => canBeRight(g.kind)).map(card)}
        {old.map((coin) => {
          const change = findOldCoin(coin.contract);
          return (
            change && (
              <FixCard
                key={`old-${coin.contract}`}
                fix={{
                  title: tr("Do you still have the old {0}?", change.before[0]),
                  text: tr(change.text),
                  href: changePath(change),
                  button: tr("How to swap it safely"),
                }}
                isSoft
              />
            )
          );
        })}
      </ul>
    </>
  );
}

/** One list of what is missing in someone's records, with a way to put each right. */
export function FixingView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: GapsAnswer }>("/api/gaps");
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("What needs fixing?")}
        subtitle={tr("What is missing in your records, and how to put it right.")}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : data.data.isEmpty ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("There are no coins in your portfolio yet. Add some first.")}
        </p>
      ) : (
        <Fixes answer={data.data} />
      )}
      <Panel title={tr("How this is worked out")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "Folioheron compares the coins you have with the purchases and sales you wrote down, in all your portfolios together."
            )}
          </li>
          <li>
            {tr(
              "Left out are amounts worth less than a dollar, coins without a price, and coins with signs of a scam. Those mostly came unasked."
            )}
            {data && data.data.leftOut > 0 && <> {tr("Now that is {0}.", data.data.leftOut)}</>}
          </li>
          <li>
            {tr(
              "Not sure when you bought something? The history in your exchange or wallet app says so, and Folioheron suggests that day's price."
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
