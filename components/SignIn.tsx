"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { QRCodeSVG } from "qrcode.react";
import { formatAddress } from "@/lib/format";
import {
  isDemoAvailable,
  useAuth,
  useEnsName,
  walletConnectProjectId,
  type ConnectorId,
} from "@/lib/wallet";
import { Icon, type IconName } from "@/components/icons";
import {
  cardClass,
  Notice,
  primaryButton,
  quietButton,
  secondaryButton,
  Spinner,
} from "@/components/ui";

const WALLETS: Array<{ id: ConnectorId; name: string; description: string; icon: IconName }> = [
  {
    id: "injected",
    name: "MetaMask",
    description: "Or any wallet in this browser",
    icon: "wallet",
  },
  ...(walletConnectProjectId
    ? [
        {
          id: "walletConnect" as const,
          name: "WalletConnect",
          description: "Scan a code with a wallet on your phone",
          icon: "phone" as const,
        },
      ]
    : []),
];

/** Shown while a phone wallet is being paired: scan it, open it on this phone, or copy it. */
function PairingCode({ uri }: { uri: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto w-fit rounded-xl bg-white p-4">
        <QRCodeSVG value={uri} size={224} title="WalletConnect code" />
      </div>
      <p className="text-[15px] text-soft">Scan this with the wallet app on your phone.</p>
      <div className="flex justify-center gap-2">
        <a href={uri} className={`${secondaryButton} sm:hidden`}>
          Open a wallet app
        </a>
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(uri).then(
              () => setCopied(true),
              () => setCopied(false)
            );
          }}
          className={secondaryButton}
        >
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}

function WalletModal({ onClose }: { onClose: () => void }) {
  const { busy, error, clearError, pairingUri, cancelPairing, signInWithWallet } = useAuth();

  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => {
    cancelPairing();
    // Closing it before it is taken away is what gives focus back.
    dialog.current?.close();
    onClose();
  };

  useEffect(() => {
    clearError();
    // A real dialog keeps the keyboard inside it, and gives focus back when it closes.
    dialog.current?.showModal();
    // Only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === dialog.current && close()}
      className="w-[calc(100%-2rem)] max-w-md rounded-3xl bg-panel p-0 text-left text-ink backdrop:bg-rail/80 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 id={titleId} className="text-xl font-semibold">
            Connect wallet
          </h2>
          <button onClick={close} aria-label="Close" className="rounded-xl p-2 hover:bg-raised">
            <Icon name="close" />
          </button>
        </div>
        {pairingUri && <PairingCode uri={pairingUri} />}
        <div className={pairingUri ? "hidden" : "space-y-3"}>
          {WALLETS.map((wallet) => (
            <button
              key={wallet.id}
              onClick={async () => {
                if (await signInWithWallet(wallet.id)) onClose();
              }}
              disabled={busy !== null}
              className="flex w-full items-center gap-4 rounded-2xl border border-edge bg-ground p-4 text-left transition-colors hover:bg-raised disabled:opacity-60"
            >
              <Icon name={wallet.icon} className="h-7 w-7 text-accent" />
              <span className="flex-1">
                <span className="block font-medium text-ink">{wallet.name}</span>
                <span className="block text-[15px] text-mute">
                  {busy === wallet.id ? "Continue in your wallet..." : wallet.description}
                </span>
              </span>
              {busy === wallet.id && <Spinner />}
            </button>
          ))}
        </div>
        {error?.from === "wallet" && (
          <div className="mt-4">
            <Notice tone="error">{error.message}</Notice>
          </div>
        )}
        <p className="mt-4 text-center text-[15px] text-mute">
          You&apos;ll sign a message to prove the wallet is yours. It&apos;s free and moves no
          funds.
        </p>
      </div>
    </dialog>
  );
}

export function ConnectButton({ size = "md" }: { size?: "md" | "lg" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`${primaryButton} ${size === "lg" ? "px-6 py-3 text-base" : ""}`}
      >
        Connect wallet
      </button>
      {open && <WalletModal onClose={() => setOpen(false)} />}
    </>
  );
}

export function DemoButton() {
  const { busy, error, signInToDemo } = useAuth();
  if (!isDemoAvailable) return null;
  return (
    <div>
      <button
        onClick={signInToDemo}
        disabled={busy !== null}
        className={`${secondaryButton} px-6 py-3 text-base`}
      >
        {busy === "demo" && <Spinner />}
        Try the demo
      </button>
      {error?.from === "demo" && (
        <p role="alert" className="mt-2 text-[15px] text-loss">
          {error.message}
        </p>
      )}
    </div>
  );
}

/** Who is signed in, and the way out. `stacked` fits it into the narrow bar on the left. */
export function AccountMenu({ stacked = false }: { stacked?: boolean }) {
  const { data: session, status } = useSession();
  const { signOut } = useAuth();
  const ensName = useEnsName();

  if (status === "loading") return <Spinner />;
  if (!session) return <ConnectButton />;
  const { isDemo, address } = session.user;
  const label = isDemo ? "Leave demo" : "Sign out";

  if (stacked) {
    return (
      <div className="flex w-full flex-col items-center gap-1 px-1 text-sm">
        <span className="max-w-full truncate text-soft" title={isDemo ? undefined : address}>
          {isDemo ? "Demo" : (ensName ?? `${address.slice(0, 4)}...${address.slice(-4)}`)}
        </span>
        <button
          onClick={signOut}
          className="flex w-[76px] flex-col items-center gap-1 rounded-xl py-2 font-medium text-mute hover:bg-raised hover:text-ink"
        >
          <Icon name="exit" className="h-[22px] w-[22px]" />
          {label}
        </button>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-4">
      <span className="hidden truncate text-[15px] text-soft sm:inline">
        {isDemo ? "Demo" : (ensName ?? formatAddress(address))}
      </span>
      <button onClick={signOut} className={quietButton}>
        <Icon name="exit" />
        {label}
      </button>
    </div>
  );
}

/** Wrap a page that only makes sense for someone who is signed in. */
export function RequireSession({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  if (status === "loading") {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }
  if (status === "unauthenticated") {
    return (
      <div className={`${cardClass} mx-auto mt-6 max-w-lg p-8 text-center sm:p-10`}>
        <h1 className="text-xl font-semibold text-ink">Connect your wallet to see this page</h1>
        <p className="mt-2 text-mute">
          {isDemoAvailable
            ? "Or look around first with sample data."
            : "Nexus reads your balances. It can never move your funds."}
        </p>
        <div className="mt-6 flex flex-wrap items-start justify-center gap-3">
          <ConnectButton size="lg" />
          <DemoButton />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
