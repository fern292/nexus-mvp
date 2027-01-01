"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useAddWallet } from "@/components/AddWallet";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { cardClass, Notice, primaryButton, secondaryButton } from "@/components/ui";
import { errorMessage, type Portfolio } from "@/lib/client-api";
import { formatAddress } from "@/lib/format";

/** An empty portfolio, and the two ways to fill it. */
export function StartPortfolio({ portfolio }: { portfolio: Portfolio }) {
  const tr = useTr();
  const { data: session } = useSession();
  const add = useAddWallet();
  const address = session?.user.address;
  const choice = "flex flex-col items-start gap-3 rounded-2xl bg-raised p-5";
  const bySync = (
    <div key="sync" className={choice}>
      <Icon name="sync" className="h-7 w-7 text-accent" />
      <h3 className="font-semibold">
        {address ? tr("Sync with your wallet") : tr("Sync with a wallet")}
      </h3>
      <p className="flex-1 text-soft">
        {address
          ? tr("Shows the real tokens and amounts in {0}. Nothing to sign.", formatAddress(address))
          : tr(
              "Paste a wallet's address to see the real tokens and amounts in it. Nothing to sign."
            )}
      </p>
      {address ? (
        <button
          onClick={() => add.mutate({ address, portfolioId: portfolio.id })}
          disabled={add.isPending}
          className={primaryButton}
        >
          {add.isPending ? tr("Reading your wallet...") : tr("Sync my wallet")}
        </button>
      ) : (
        <Link href="/wallets" className={secondaryButton}>
          {tr("Add a wallet")}
        </Link>
      )}
    </div>
  );
  const byHand = (
    <div key="hand" className={choice}>
      <Icon name="hand" className="h-7 w-7 text-accent" />
      <h3 className="font-semibold">{tr("Add tokens by hand")}</h3>
      <p className="flex-1 text-soft">
        {tr("Search for a token and type in an amount. Your wallet won't change it.")}
      </p>
      <a href="#add-token" className={address ? secondaryButton : primaryButton}>
        {tr("Add tokens")}
      </a>
    </div>
  );
  return (
    <section className={`${cardClass} p-5 sm:p-7`}>
      <h2 className="text-xl font-semibold">{tr("{0} is empty", portfolio.name)}</h2>
      <p className="mt-1 text-mute">{tr("How do you want to fill it? You can change later.")}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {address ? [bySync, byHand] : [byHand, bySync]}
      </div>
      {add.error && (
        <div className="mt-4">
          <Notice tone="error">{tr.any(errorMessage(add.error))}</Notice>
        </div>
      )}
    </section>
  );
}
