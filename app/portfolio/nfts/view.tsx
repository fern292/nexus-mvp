"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { linkClass, Notice, PageHeader, Panel, Skeleton } from "@/components/ui";
import { useApi, type Wallet } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";
import type { Nft, Nfts } from "@/lib/nfts";

function Picture({ nft }: { nft: Nft }) {
  const tr = useTr();
  const [isBroken, setIsBroken] = useState(false);
  return (
    <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-raised">
      {nft.picture && !isBroken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={nft.picture}
          alt={nft.name}
          loading="lazy"
          onError={() => setIsBroken(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="px-3 text-center text-sm text-mute">{tr("No picture")}</span>
      )}
    </div>
  );
}

function Card({ nft }: { nft: Nft }) {
  const tr = useTr();
  return (
    <li className="min-w-0 space-y-2">
      <Picture nft={nft} />
      <div className="text-[0.9375rem]">
        <p className="break-words font-medium">
          {nft.link ? (
            <a href={nft.link} target="_blank" rel="noreferrer nofollow" className={linkClass}>
              {nft.name}
            </a>
          ) : (
            nft.name
          )}
          {nft.amount > 1 && !tr.isHidden && <span className="text-mute"> × {nft.amount}</span>}
        </p>
        <p className="break-words text-sm text-mute">
          {[nft.collection, tr("on {0}", nft.network)].filter(Boolean).join(" · ")}
        </p>
      </div>
    </li>
  );
}

function WalletNfts({ wallet }: { wallet: Wallet }) {
  const tr = useTr();
  const { data, error } = useApi<{ data: Nfts }>(`/api/wallets/${wallet.id}/nfts`);
  const found = data?.data;
  return (
    <Panel title={wallet.label || wallet.ensName || formatAddress(wallet.address)}>
      <div className="space-y-4">
        {error && !found && <Notice tone="error">{tr.any(error.message)}</Notice>}
        {!found && !error && (
          <div role="status" aria-label={tr("Looking for NFTs")}>
            <Skeleton className="h-40" />
          </div>
        )}
        {found && found.nfts.length > 0 && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {found.nfts.map((nft) => (
              <Card key={nft.id} nft={nft} />
            ))}
          </ul>
        )}
        {found && found.nfts.length === 0 && (
          <p className="text-mute">{tr("No NFTs found in this wallet.")}</p>
        )}
        {found && found.unread.length > 0 && (
          <p className="text-[0.9375rem] text-warn">
            {tr("{0} couldn't be read just now.", tr.list(found.unread))}
          </p>
        )}
        {found?.hasMore && (
          <p className="text-[0.9375rem] text-mute">
            {tr("This wallet has more than Folioheron reads. These are the newest.")}
          </p>
        )}
      </div>
    </Panel>
  );
}

export function NftsView() {
  const tr = useTr();
  const { data, error } = useApi<{ data: Wallet[] }>("/api/wallets");
  const wallets = data?.data.filter((w) => w.hasNfts) ?? [];
  return (
    <div className="space-y-4 sm:space-y-5">
      <Link href="/portfolio" className={`${linkClass} inline-flex items-center gap-1`}>
        <Icon name="down" className="h-4 w-4 rotate-90" />
        {tr("Portfolio")}
      </Link>
      <PageHeader
        title={tr("NFTs")}
        subtitle={tr("Pictures, tickets and other single things in your Ethereum wallets")}
      />
      {error && !data && <Notice tone="error">{tr.any(error.message)}</Notice>}
      {!data && !error && <Skeleton className="h-60" />}
      {data && wallets.length === 0 && (
        <Panel title={tr("Nothing to show yet")}>
          <p className="text-soft">
            {tr.rich(
              "Folioheron looks for NFTs in Ethereum wallets. Add one under <0>Wallets</0>.",
              (s) => (
                <Link href="/wallets" className={linkClass}>
                  {s}
                </Link>
              )
            )}
          </p>
        </Panel>
      )}
      {wallets.map((wallet) => (
        <WalletNfts key={wallet.id} wallet={wallet} />
      ))}
      {wallets.length > 0 && (
        <p className="max-w-prose text-sm text-mute">
          {tr(
            "They aren't part of your total, because nobody can say what one is worth until it's sold. NFTs that look like junk or a trap are left out. If a stranger sends you one, don't open any website it names."
          )}
        </p>
      )}
    </div>
  );
}
