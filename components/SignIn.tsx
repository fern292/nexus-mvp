"use client";

import { useEffect, useState } from "react";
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
import { secondaryButton, Spinner } from "@/components/ui";

const WALLETS: Array<{ id: ConnectorId; name: string; description: string; icon: string }> = [
  { id: "injected", name: "MetaMask", description: "Or any wallet in this browser", icon: "🦊" },
  ...(walletConnectProjectId
    ? [
        {
          id: "walletConnect" as const,
          name: "WalletConnect",
          description: "Scan a code with a wallet on your phone",
          icon: "📱",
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
      <p className="text-sm text-gray-300">Scan this with the wallet app on your phone.</p>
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

  const close = () => {
    cancelPairing();
    onClose();
  };

  useEffect(() => {
    clearError();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // Only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-title"
        className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6 text-left shadow-2xl"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id="wallet-title" className="text-xl font-semibold text-white">
            Connect wallet
          </h2>
          <button
            onClick={close}
            aria-label="Close"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white"
          >
            ✕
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
              className="flex w-full items-center gap-4 rounded-xl border border-gray-700 bg-gray-800/50 p-4 text-left transition-colors hover:border-indigo-500 hover:bg-gray-800 disabled:opacity-60"
            >
              <span className="text-2xl">{wallet.icon}</span>
              <span className="flex-1">
                <span className="block font-medium text-white">{wallet.name}</span>
                <span className="block text-sm text-gray-400">
                  {busy === wallet.id ? "Continue in your wallet..." : wallet.description}
                </span>
              </span>
              {busy === wallet.id && <Spinner />}
            </button>
          ))}
        </div>
        {error?.from === "wallet" && (
          <p role="alert" className="mt-4 rounded-lg bg-red-900/30 p-3 text-sm text-red-300">
            {error.message}
          </p>
        )}
        <p className="mt-4 text-center text-xs text-gray-400">
          You&apos;ll sign a message to prove the wallet is yours. It&apos;s free and moves no
          funds.
        </p>
      </div>
    </div>
  );
}

export function ConnectButton({ size = "md" }: { size?: "md" | "lg" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`rounded-lg bg-indigo-600 font-medium text-white transition-colors hover:bg-indigo-500 ${
          size === "lg" ? "px-6 py-3" : "px-4 py-2 text-sm"
        }`}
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
        className="flex items-center gap-2 rounded-lg border border-gray-600 px-6 py-3 font-medium text-gray-100 transition-colors hover:border-gray-400 hover:bg-gray-800 disabled:opacity-60"
      >
        {busy === "demo" && <Spinner />}
        Try the demo
      </button>
      {error?.from === "demo" && (
        <p role="alert" className="mt-2 text-sm text-red-300">
          {error.message}
        </p>
      )}
    </div>
  );
}

/** The top-right corner: who is signed in, or the way in. */
export function AccountMenu() {
  const { data: session, status } = useSession();
  const { signOut } = useAuth();
  const ensName = useEnsName();

  if (status === "loading") return <Spinner />;
  if (!session) return <ConnectButton />;

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="flex items-center gap-2 rounded-lg bg-gray-800 px-3 py-2">
        <span
          className={`h-2 w-2 rounded-full ${session.user.isDemo ? "bg-amber-400" : "bg-green-500"}`}
        />
        <span className="max-w-[9rem] truncate text-sm font-medium text-white">
          {session.user.isDemo ? "Demo" : (ensName ?? formatAddress(session.user.address))}
        </span>
      </div>
      <button
        onClick={signOut}
        className="rounded-lg border border-gray-700 px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
      >
        {session.user.isDemo ? "Leave demo" : "Sign out"}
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
      <div className="mx-auto max-w-lg rounded-xl border border-gray-800 bg-gray-900/50 p-10 text-center">
        <h1 className="text-xl font-semibold text-white">Connect your wallet to see this page</h1>
        <p className="mt-2 text-gray-400">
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
