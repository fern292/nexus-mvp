"use client";

import { useEffect, useState } from "react";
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

/** For someone without a wallet: where to get one, and how to come back with it. */
function GetWallet({ message }: { message: string }) {
  // A phone's browser can't hold a wallet. There, the page has to be opened inside the app.
  const [isPhone] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const { host, pathname } = window.location;
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-edge bg-ground p-4 text-[15px]">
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

/** The demo wallet asks what MetaMask would, so a visitor sees how signing in works. */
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
      <p className="text-[15px] text-soft">
        This stands in for MetaMask. It holds made-up coins at real prices, and you use Nexus with
        it like with your own wallet.
      </p>
      <div className="space-y-3 rounded-2xl border border-edge bg-ground p-4 text-[15px]">
        <div className="flex items-center gap-3">
          <Icon name="wallet" className="h-7 w-7 text-accent" />
          <div className="min-w-0">
            <p className="font-medium">Demo wallet</p>
            <p className="font-mono text-sm text-mute">
              {wallet ? formatAddress(wallet.address) : "0x..."}
            </p>
          </div>
        </div>
        <div className="border-t border-line pt-3">
          <p className="text-mute">Nexus asks you to sign:</p>
          <p className="mt-1">{SIGN_IN_STATEMENT}</p>
        </div>
      </div>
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
          Sign and open the demo
        </button>
        <button onClick={onClose} className={secondaryButton}>
          Cancel
        </button>
      </div>
      <p className="text-sm text-mute">
        You get an account of your own for a day. After that it&apos;s deleted.
      </p>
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
    <Dialog title={showsDemo ? "Demo wallet" : "Connect wallet"} onClose={close}>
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
                  <span className="block text-[15px] text-mute">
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
                  <span className="block font-medium text-ink">Demo wallet</span>
                  <span className="block text-[15px] text-mute">Try Nexus without a wallet</span>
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
          <p className="mt-4 text-center text-[15px] text-mute">
            You&apos;ll sign a message to prove the wallet is yours. It&apos;s free and moves no
            funds.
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
