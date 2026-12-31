"use client";

import { useQueries, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { PermissionList } from "@/components/Permissions";
import { cardClass, linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { errorMessage, useApi, type Wallet } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { askPermissions, isUrgent, isWhole } from "@/lib/permission-notes";

function Wallets({ wallets }: { wallets: Wallet[] }) {
  const tr = useTr();
  const queryClient = useQueryClient();
  const isAnswered = (id: string) =>
    (queryClient.getQueryState(askPermissions(id).queryKey)?.status ?? "pending") !== "pending";
  const answers = useQueries({
    // One after the other, as each asks every network about everything that wallet did. Not
    // "enabled" as a function: the next one would never notice that its turn has come.
    queries: wallets.map(({ id }, i) => ({
      ...askPermissions(id),
      enabled: i === 0 || isAnswered(wallets[i - 1].id),
    })),
  });
  const done = answers.filter((a) => !a.isPending).length;
  const found = answers.flatMap((a) => a.data?.data.permissions ?? []);
  const people = found.filter((p) => p.isPerson).length;
  const urgent = found.filter(isUrgent).length;
  const failed = answers.filter((a) => a.isError).length;
  const allRead = answers.every((a) => a.data && isWhole(a.data.data));
  return (
    <>
      <p role="status" className="flex items-center gap-2 text-lg">
        {urgent === 0 && allRead && <Icon name="check" className="h-6 w-6 shrink-0 text-gain" />}
        {done < wallets.length
          ? tr(
              "Looking at wallet {0} of {1}. Each can take half a minute.",
              done + 1,
              wallets.length
            )
          : failed === wallets.length
            ? tr("None of your wallets could be read just now.")
            : urgent === 0
              ? allRead
                ? tr("Nobody can take anything out of your wallets right now.")
                : tr("Nothing stands out so far, but not everything could be read.")
              : urgent === 1
                ? tr("One permission is worth a look.")
                : tr("{0} permissions are worth a look.", urgent)}
      </p>
      {people > 0 && (
        <Notice tone="error">
          {tr(
            "A personal address may take your coins. Apps don't work like that, but thieves do. Look at that one first."
          )}
        </Notice>
      )}
      <ul className="space-y-4">
        {wallets.map((wallet, i) => {
          const { data, error, fetchStatus } = answers[i];
          const name = wallet.label || wallet.ensName || formatAddress(wallet.address);
          return (
            <li key={wallet.id} className={`${cardClass} space-y-3 p-5`}>
              <h2 className="break-words text-lg font-semibold">{name}</h2>
              {data ? (
                <PermissionList found={data.data} address={wallet.address} isShort />
              ) : error ? (
                <Notice tone="error">{tr.any(errorMessage(error))}</Notice>
              ) : (
                <p className="text-[0.9375rem] text-mute">
                  {fetchStatus === "fetching"
                    ? tr("Looking through everything this wallet did. This can take half a minute.")
                    : tr("This one is next.")}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Who may still take coins out of any of someone's wallets, all on one page. */
export function AllPermissionsView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Wallet[] }>("/api/wallets");
  const wallets = data?.data.filter((w) => w.hasPermissions);
  return (
    <div className="space-y-6">
      <Link href="/wallets" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Wallets")}
      </Link>
      <PageHeader
        title={tr("Which apps can still move my coins?")}
        subtitle={tr("Permissions your wallets gave, and which of them to cancel.")}
      />
      {error && !data ? (
        <Notice tone="error">{tr.any(error.message)}</Notice>
      ) : !wallets ? (
        <Skeleton className="h-96" />
      ) : wallets.length === 0 ? (
        <p className={`${cardClass} p-6 text-[0.9375rem] text-mute`}>
          {tr(
            "You have no wallet on Ethereum or a network like it. Only those can give such permissions, so there is nothing to check."
          )}
        </p>
      ) : (
        <Wallets wallets={wallets} />
      )}
      <Panel title={tr("What is a permission?")}>
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-[0.9375rem] text-mute">
          <li>
            {tr(
              "To swap or lend a coin, an app asks your wallet for permission to take it. That permission stays after you're done, so if the app is broken into, or was a trick, your coins can be taken later."
            )}
          </li>
          <li>
            {tr("Cancel what you no longer use. If you need the app again, it simply asks again.")}
          </li>
          <li>
            {tr(
              "“Cancel it” opens Revoke.cash, a well-known site that isn't part of Folioheron. Connect this wallet there and press “Revoke”. The network asks a small fee. Folioheron can't do it for you, because it never moves or changes anything."
            )}
          </li>
          <li>
            {tr(
              "Permissions that were given by only signing a message can be missing here, and so can those on Solana."
            )}
          </li>
        </ul>
      </Panel>
    </div>
  );
}
