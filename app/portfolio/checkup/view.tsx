"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import {
  type Checkup,
  CHECKUP_DAYS,
  DEEP_FALL,
  LARGE,
  MANY_SMALL,
  MOST,
} from "@/lib/checkup-notes";
import { errorMessage, useApi } from "@/lib/client-api";
import type { NamedCoin } from "@/lib/coin-names";
import type { Tr } from "@/lib/language";
import { COINS_TO_COME } from "@/lib/supply-list";

interface Note {
  id: string;
  /** Whether it is worth a look, or simply good to know. */
  isLook: boolean;
  title: string;
  text: string;
  link?: [href: string, label: string];
}

const MAX_NAMES = 6;
const percent = (n: number) => (n > 0 && n < 1 ? "<1%" : `${Math.round(n)}%`);
const coinPage = (coin: NamedCoin) => `/portfolio/${encodeURIComponent(coin.contract)}`;

function nameAll(coins: NamedCoin[], tr: Tr) {
  const names = coins.slice(0, MAX_NAMES).map((c) => c.name);
  const others = coins.length - names.length;
  return others > 0 ? tr("{0} and {1} more", names.join(", "), others) : names.join(", ");
}

/** What the numbers say, in words. What is worth a look comes first. */
function writeNotes(c: Checkup, tr: Tr): Note[] {
  const notes: Note[] = [];
  if (c.dangers.length > 0) {
    notes.push({
      id: "dangers",
      isLook: true,
      title: tr("Signs of a scam: {0}", nameAll(c.dangers, tr)),
      text: tr(
        "Don't follow links that came with such a coin, and don't try to sell it on a site you don't know. Its page says what was found."
      ),
      link: [coinPage(c.dangers[0]), tr("Look at {0}", c.dangers[0].name)],
    });
  }
  if (c.largest) {
    const { coin, share, isStable } = c.largest;
    const isLook = share >= MOST && !isStable;
    notes.push({
      id: "largest",
      isLook,
      title:
        c.count === 1
          ? tr("Everything is in one coin: {0}", coin.name)
          : share >= LARGE
            ? tr("{0} is in one coin: {1}", percent(share), coin.name)
            : tr("No coin is more than {0} of everything", `${LARGE}%`),
      text: isStable
        ? tr("It is meant to stay at $1. If it ever lost that, most of the harm would be here.")
        : share >= LARGE
          ? tr(
              "If {0} lost half its price, you would lose {1} of everything.",
              coin.name,
              percent(share / 2)
            )
          : tr(
              "The largest is {0} with {1}. Trouble with one coin leaves most of the rest alone.",
              coin.name,
              percent(share)
            ),
      link: [coinPage(coin), tr("Look at {0}", coin.name)],
    });
  }
  for (const [i, group] of c.groups.entries()) {
    notes.push({
      id: `group-${i}`,
      isLook: group.share >= MOST,
      title: tr("These usually rise and fall together: {0}", nameAll(group.coins, tr)),
      text: tr(
        "They are {0} of what you have. On a bad day for one, the others tend to fall too, so they protect you less than their number suggests.",
        percent(group.share)
      ),
    });
  }
  if (c.worst) {
    const lost = -c.worst.percent;
    notes.push({
      id: "worst",
      isLook: lost >= DEEP_FALL,
      title: tr("Your worst day would have been {0}: down {1}", tr.day(c.worst.day), percent(lost)),
      text: tr(
        "That is the largest fall in a day over the last {0} days, had you had the same coins as now. With what you have today it would be {1}.",
        CHECKUP_DAYS,
        tr.usd((c.totalUsd * lost) / 100)
      ),
    });
  }
  if (c.small && c.small.coins.length > 0) {
    notes.push({
      id: "small",
      isLook: c.small.share >= MANY_SMALL,
      title: tr("{0} is in coins outside the thousand largest", percent(c.small.share)),
      text: tr(
        "{0}. Coins this small can lose nearly everything in days, and may be hard to sell at the price you see.",
        nameAll(c.small.coins, tr)
      ),
    });
  }
  if (c.toCome.length > 0) {
    const [first] = c.toCome;
    notes.push({
      id: "to-come",
      isLook: true,
      title: tr(
        "Many more are still to come: {0}",
        nameAll(
          c.toCome.map((t) => t.coin),
          tr
        )
      ),
      text: `${
        first.isLocked
          ? tr("{0} of all {1} is locked for now.", percent(first.percent), first.coin.name)
          : tr("{0} of all {1} isn't made yet.", percent(first.percent), first.coin.name)
      } ${tr("When new coins reach the market faster than people buy them, the price tends to fall.")}`,
      link: [COINS_TO_COME, tr("Which coins have many more to come?")],
    });
  }
  if (c.drifted.length > 0) {
    notes.push({
      id: "drifted",
      isLook: true,
      title: tr("Far from the mix you want: {0}", nameAll(c.drifted, tr)),
      text: tr("You wrote down a share for each coin, and these are five points or more away."),
      link: ["/portfolio/targets", tr("Target mix")],
    });
  }
  if (c.knownShare > 0) {
    notes.push({
      id: "stable",
      isLook: false,
      title:
        c.stableShare > 0
          ? tr("{0} is in stablecoins", percent(c.stableShare))
          : tr("Nothing is in stablecoins"),
      text:
        c.stableShare > 0
          ? tr(
              "That part hardly moves when the market does, so everything together falls and rises less."
            )
          : tr("So everything moves with the market, up as well as down."),
    });
  }
  return notes.sort((a, b) => Number(b.isLook) - Number(a.isLook));
}

function NoteCard({ note }: { note: Note }) {
  const tr = useTr();
  return (
    <li className={`${cardClass} flex gap-4 p-5`}>
      <Icon
        name={note.isLook ? "warning" : "check"}
        className={`mt-0.5 h-6 w-6 shrink-0 ${note.isLook ? "text-warn" : "text-gain"}`}
      />
      <div className="min-w-0 space-y-1">
        <p className={`text-sm font-medium ${note.isLook ? "text-warn" : "text-mute"}`}>
          {note.isLook ? tr("Worth a look") : tr("Good to know")}
        </p>
        <h2 className="break-words text-lg font-medium">{note.title}</h2>
        <p className="max-w-prose break-words text-[0.9375rem] text-soft">{note.text}</p>
        {note.link && (
          <Link href={note.link[0]} className={`${linkClass} inline-block py-1 text-[0.9375rem]`}>
            {note.link[1]}
          </Link>
        )}
      </div>
    </li>
  );
}

function Notes({ checkup }: { checkup: Checkup }) {
  const tr = useTr();
  const notes = writeNotes(checkup, tr);
  const looks = notes.filter((n) => n.isLook).length;
  return (
    <>
      <p className="text-lg">
        {looks === 0
          ? tr("Nothing stands out.")
          : looks === 1
            ? tr("One thing is worth a look.")
            : tr("{0} things are worth a look.", looks)}
      </p>
      <ul className="space-y-4">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </ul>
    </>
  );
}

/** What stands out about everything someone has, in plain words. */
export function CheckupView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Checkup }>("/api/checkup");
  return (
    <div className="space-y-6">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("Portfolio checkup")}
        subtitle={tr("What stands out about your coins, in plain words.")}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
      ) : !data ? (
        <Skeleton className="h-96" />
      ) : data.data.count === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr("There are no coins with a price in your portfolio yet. Add some first.")}
        </p>
      ) : (
        <Notes checkup={data.data} />
      )}
      <Panel title={tr("How this is worked out")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr("This looks at all your portfolios together. Coins without a price are left out.")}
          </li>
          <li>
            {tr(
              "Which coins move together, and the worst day, come from one price a day over the last {0} days. The next {0} can be different.",
              CHECKUP_DAYS
            )}
          </li>
          <li>
            {tr(
              '"Worth a look" starts at {0} in one coin or in coins that move together, a fall of {1} in a day, or {2} in small coins.',
              `${MOST}%`,
              `${DEEP_FALL}%`,
              `${MANY_SMALL}%`
            )}
          </li>
          <li>{tr("These are observations, not advice. What suits you depends on you.")}</li>
        </ul>
      </Panel>
    </div>
  );
}
