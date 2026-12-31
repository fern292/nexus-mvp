"use client";

import { useQuery } from "@tanstack/react-query";
import { useTr } from "@/components/Language";
import { COVER } from "@/lib/hidden";
import { linkClass, Notice, secondaryButton } from "@/components/ui";
import { errorMessage } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import { askPermissions, isUrgent } from "@/lib/permission-notes";
import type { Permission, Permissions as Found } from "@/lib/permissions";

/** Where the owner of a wallet can cancel what it allowed on one network. */
const cancelPage = (address: string, chainId: number) =>
  `https://revoke.cash/address/${address}?chainId=${chainId}`;

function Row({ permission, address }: { permission: Permission; address: string | null }) {
  const tr = useTr();
  const { symbol, network, app, spender, isPerson, isCollection, amount, atRiskUsd } = permission;
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="text-base font-semibold text-ink">
          {app ?? (isPerson ? tr("A personal address") : tr("An app Folioheron doesn't know"))}{" "}
          <span className="font-mono text-sm font-normal text-mute" title={spender}>
            {formatAddress(spender)}
          </span>
        </p>
        <p className="text-[0.9375rem] text-soft">
          {isCollection
            ? tr("May take everything you have of {0} on {1}", symbol, network)
            : amount === null
              ? tr("May take all your {0} on {1}, without a limit", symbol, network)
              : tr(
                  "May take up to {0} {1} on {2}",
                  tr.isHidden
                    ? COVER
                    : amount.toLocaleString("en-US", { maximumSignificantDigits: 6 }),
                  symbol,
                  network
                )}
        </p>
        <p className="text-sm text-mute">
          {isCollection
            ? tr("Folioheron doesn't know what a collection is worth.")
            : atRiskUsd > 0
              ? tr("That is {0} right now.", tr.usd(atRiskUsd))
              : tr("There is nothing to take right now, but there is once you receive some.")}
        </p>
        {isPerson && (
          <p className="text-[0.9375rem] font-medium text-loss">
            {tr(
              "Apps don't use personal addresses for this, but thieves do. Cancel it if you don't know who this is."
            )}
          </p>
        )}
      </div>
      {address && (
        <a
          href={cancelPage(address, permission.chainId)}
          target="_blank"
          rel="noreferrer"
          aria-label={tr("Cancel {0} for {1}", symbol, app ?? formatAddress(spender))}
          className={`${secondaryButton} shrink-0 self-start text-center sm:self-center`}
        >
          {tr("Cancel it")}
        </a>
      )}
    </li>
  );
}

/** Who may take coins out of a wallet without asking again. */
export function Permissions({ id, address }: { id: string; address: string }) {
  const tr = useTr();
  const { data, error } = useQuery(askPermissions(id));
  if (error && !data) return <Notice tone="error">{tr.any(errorMessage(error))}</Notice>;
  if (!data) {
    return (
      <p role="status" className="text-[0.9375rem] text-soft">
        {tr("Looking through everything this wallet did. This can take half a minute.")}
      </p>
    );
  }
  return <PermissionList found={data.data} address={address} />;
}

/**
 * The permissions of one wallet. The short one leaves out what the page around it explains, and its
 * name, as there are several on that page, each below the name of its wallet.
 */
export function PermissionList({
  found,
  address,
  isShort = false,
}: {
  found: Found;
  address: string;
  isShort?: boolean;
}) {
  const tr = useTr();
  const { permissions, since, unread, isExample } = found;
  const urgent = permissions.filter(isUrgent);
  const rest = permissions.filter((p) => !isUrgent(p));
  const list = (some: Permission[]) => (
    <ul className="divide-y divide-line">
      {some.map((p) => (
        <Row
          key={`${p.chainId} ${p.symbol} ${p.spender} ${p.amount}`}
          permission={p}
          address={isExample ? null : address}
        />
      ))}
    </ul>
  );
  return (
    <section aria-label={isShort ? undefined : tr("Permissions")} className="space-y-3">
      {!isShort && (
        <p className="text-[0.9375rem] text-soft">
          {tr(
            "To swap or lend a coin, an app asks your wallet for permission to take it. That permission stays after you're done, so if the app is broken into, or was a trick, your coins can be taken later."
          )}
        </p>
      )}
      {isExample && permissions.length > 0 && (
        <Notice tone="warning">
          {tr(
            "These are examples, as this is a pretend wallet. The first one is what a trick looks like."
          )}
        </Notice>
      )}
      {unread.length > 0 && (
        <Notice tone="warning">
          {tr("Couldn't read {0} just now, so permissions there are missing.", unread.join(", "))}
        </Notice>
      )}
      {permissions.length === 0 ? (
        <p className="py-2 text-base font-medium text-ink">
          {tr("Folioheron found nobody who may take coins out of this wallet.")}
        </p>
      ) : (
        <>
          {list(urgent)}
          {rest.length > 0 && urgent.length > 0 ? (
            <details>
              <summary className="cursor-pointer py-2 text-[0.9375rem] font-medium text-accent">
                {tr("{0} more, with nothing to take right now", rest.length)}
              </summary>
              {list(rest)}
            </details>
          ) : (
            list(rest)
          )}
        </>
      )}
      {permissions.length > 0 && !isExample && !isShort && (
        <p className="text-sm text-mute">
          {tr(
            "“Cancel it” opens Revoke.cash, a well-known site that isn't part of Folioheron. Connect this wallet there and press “Revoke”. The network asks a small fee. Folioheron can't do it for you, because it never moves or changes anything."
          )}
        </p>
      )}
      {!isExample && (
        <p className="text-sm text-mute">
          {since && (
            <>
              {tr(
                "This wallet did a lot, so Folioheron only looked back to {0}.",
                new Date(`${since}T00:00:00Z`).toLocaleDateString(tr.locale, {
                  dateStyle: "long",
                  timeZone: "UTC",
                })
              )}{" "}
            </>
          )}
          {tr.rich(
            "Permissions that were given by only signing a message can be missing here. <0>Revoke.cash</0> looks for those too.",
            (s) => (
              <a
                href={cancelPage(address, 1)}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                {s}
              </a>
            )
          )}
        </p>
      )}
    </section>
  );
}
