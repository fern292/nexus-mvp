"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { QRCodeSVG } from "qrcode.react";
import { formatAddress } from "@/lib/format";
import {
  createDemoWallet,
  isDemoAvailable,
  SIGN_IN_STATEMENT,
  useAuth,
  useEnsName,
  walletConnectProjectId,
  type ConnectorId,
  type Signer,
} from "@/lib/wallet";
import { Dialog } from "@/components/Dialog";
import { Icon, type IconName } from "@/components/icons";
import {
  cardClass,
  linkClass,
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

const walletButton =
  "flex w-full items-center gap-4 rounded-2xl border border-edge bg-ground p-4 text-left transition-colors hover:bg-raised disabled:opacity-60";

/** Shown while a phone wallet is being paired: scan it, open it on this phone, or copy it. */
function PairingCode({ uri }: { uri: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto w-fit rounded-xl bg-white p-4">
        <QRCodeSVG value={uri} size={224} title="WalletConnect code" />
      </div>
      <p className="text-[0.9375rem] text-soft">Scan this with the wallet app on your phone.</p>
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

/** For someone without a wallet: where to get one, and how to come back with it. */
function GetWallet({ message }: { message: string }) {
  // A phone's browser can't hold a wallet. There, the page has to be opened inside the app.
  const [isPhone] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const { host, pathname } = window.location;
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-edge bg-ground p-4 text-[0.9375rem]">
      <p role="alert" className="font-medium text-ink">
        {message}
      </p>
      <p className="text-soft">
        {isPhone
          ? "Get the free MetaMask app, then open Nexus inside it."
          : "MetaMask is free. Once it's installed and set up, reload this page and connect again."}
      </p>
      <div className="flex flex-wrap gap-2">
        <a
          href="https://metamask.io/download"
          target="_blank"
          rel="noreferrer"
          className={primaryButton}
        >
          {isPhone ? "Get MetaMask" : "Install MetaMask"}
        </a>
        {isPhone ? (
          <a href={`https://metamask.app.link/dapp/${host}${pathname}`} className={secondaryButton}>
            Open in MetaMask
          </a>
        ) : (
          <button onClick={() => window.location.reload()} className={secondaryButton}>
            Reload page
          </button>
        )}
      </div>
    </div>
  );
}

const DEMO_FACTS: Array<{ icon: IconName; text: string }> = [
  { icon: "stack", text: "The coins are pretend, so you can't lose or spend any money." },
  { icon: "lock", text: "Nothing to install. No name, email or password needed." },
  { icon: "eye", text: "Press anything you like. The demo is deleted after a day." },
];

/** What the demo is, for someone who may never have heard of a wallet. */
function DemoWallet({ onClose }: { onClose: () => void }) {
  const { busy, error, signInToDemo } = useAuth();
  const [wallet, setWallet] = useState<Signer | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let isOpen = true;
    createDemoWallet().then(
      (made) => isOpen && setWallet(made),
      () => isOpen && setFailed(true)
    );
    return () => {
      isOpen = false;
    };
  }, []);

  return (
    <div className="space-y-4">
      <p className="text-soft">
        Nexus shows what people&apos;s digital coins are worth. Normally you&apos;d sign in with
        your own <b className="font-semibold text-ink">wallet</b>, an app that keeps your coins. For
        the demo, we lend you a practice one.
      </p>
      <ul className="space-y-3">
        {DEMO_FACTS.map(({ icon, text }) => (
          <li key={text} className="flex gap-3">
            <Icon name={icon} className="mt-0.5 h-6 w-6 text-accent" />
            {text}
          </li>
        ))}
      </ul>
      <details className="rounded-2xl border border-edge bg-ground p-4 text-[0.9375rem]">
        <summary className="cursor-pointer font-medium">What happens when I open it?</summary>
        <p className="mt-3 text-soft">
          With your own wallet, you&apos;d be asked to approve the message below to sign in. The
          practice wallet does that for you.
        </p>
        <div className="mt-3 flex items-center gap-3">
          <Icon name="wallet" className="h-7 w-7 text-accent" />
          <div className="min-w-0">
            <p className="font-medium">Demo wallet</p>
            <p className="font-mono text-sm text-mute">
              {wallet ? formatAddress(wallet.address) : "0x..."}
            </p>
          </div>
        </div>
        <p className="mt-3 border-t border-line pt-3">{SIGN_IN_STATEMENT}</p>
      </details>
      {(failed || error?.from === "demo") && (
        <Notice tone="error">
          {error?.message ?? "The demo wallet couldn't be made. Reload the page and try again."}
        </Notice>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={async () => {
            if (await signInToDemo(wallet!)) onClose();
          }}
          disabled={!wallet || busy !== null}
          className={primaryButton}
        >
          {busy === "demo" && <Spinner />}
          Open the demo
        </button>
        <button onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function WalletModal({ isDemo = false, onClose }: { isDemo?: boolean; onClose: () => void }) {
  const { busy, error, clearError, pairingUri, cancelPairing, signInWithWallet } = useAuth();

  const [showsDemo, setShowsDemo] = useState(isDemo);
  const close = () => {
    cancelPairing();
    onClose();
  };

  useEffect(() => {
    clearError();
    // Only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Dialog title={showsDemo ? "Try the demo" : "Connect wallet"} onClose={close}>
      {showsDemo ? (
        <DemoWallet onClose={close} />
      ) : (
        <>
          {pairingUri && <PairingCode uri={pairingUri} />}
          <div className={pairingUri ? "hidden" : "space-y-3"}>
            {WALLETS.map((wallet) => (
              <button
                key={wallet.id}
                onClick={async () => {
                  if (await signInWithWallet(wallet.id)) onClose();
                }}
                disabled={busy !== null}
                className={walletButton}
              >
                <Icon name={wallet.icon} className="h-7 w-7 text-accent" />
                <span className="flex-1">
                  <span className="block font-medium text-ink">{wallet.name}</span>
                  <span className="block text-[0.9375rem] text-mute">
                    {busy === wallet.id ? "Continue in your wallet..." : wallet.description}
                  </span>
                </span>
                {busy === wallet.id && <Spinner />}
              </button>
            ))}
            {isDemoAvailable && (
              <button
                onClick={() => setShowsDemo(true)}
                disabled={busy !== null}
                className={walletButton}
              >
                <Icon name="eye" className="h-7 w-7 text-accent" />
                <span className="flex-1">
                  <span className="block font-medium text-ink">Try the demo</span>
                  <span className="block text-[0.9375rem] text-mute">
                    Pretend coins. You don&apos;t need a wallet
                  </span>
                </span>
              </button>
            )}
          </div>
          {error?.from === "noWallet" && <GetWallet message={error.message} />}
          {error?.from === "wallet" && (
            <div className="mt-4">
              <Notice tone="error">{error.message}</Notice>
            </div>
          )}
          <p className="mt-4 text-center text-[0.9375rem] text-mute">
            You&apos;ll sign a message to prove the wallet is yours. It&apos;s free and moves no
            funds.
          </p>
          <p className="mt-2 text-center text-[0.9375rem]">
            <Link href="/help" onClick={close} className={linkClass}>
              What is a wallet?
            </Link>
          </p>
        </>
      )}
    </Dialog>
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
  const [open, setOpen] = useState(false);
  if (!isDemoAvailable) return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={`${secondaryButton} px-6 py-3 text-base`}>
        Try the demo
      </button>
      {open && <WalletModal isDemo onClose={() => setOpen(false)} />}
    </>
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
        <span className="max-w-full truncate text-soft" title={address}>
          {isDemo ? "Demo wallet" : (ensName ?? `${address.slice(0, 4)}...${address.slice(-4)}`)}
        </span>
        <button
          onClick={signOut}
          className="flex w-[4.75rem] flex-col items-center gap-1 rounded-xl py-2 font-medium text-mute hover:bg-raised hover:text-ink"
        >
          <Icon name="exit" className="h-[1.375rem] w-[1.375rem]" />
          {label}
        </button>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-4">
      <span className="hidden truncate text-[0.9375rem] text-soft sm:inline">
        {isDemo ? "Demo wallet" : (ensName ?? formatAddress(address))}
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
            ? "Or try everything first with a demo wallet."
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
