"use client";

import { useTr } from "@/components/Language";
import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { type DehydratedState, HydrationBoundary } from "@tanstack/react-query";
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
import { JoinAccounts } from "@/components/JoinAccounts";
import { Dialog } from "@/components/Dialog";
import { Icon, type IconName } from "@/components/icons";
import {
  cardClass,
  inputClass,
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
          description: "Use a wallet app on your phone",
          icon: "phone" as const,
        },
      ]
    : []),
];

const walletButton =
  "flex w-full items-center gap-4 rounded-2xl border border-edge bg-ground p-4 text-left transition-colors hover:bg-raised disabled:opacity-60";

const isOnPhone = () => window.matchMedia("(pointer: coarse)").matches;

/** Shown while a phone wallet is being paired: scan it, open it on this phone, or copy it. */
function PairingCode({ uri }: { uri: string }) {
  const tr = useTr();
  const [copied, setCopied] = useState(false);
  const [isPhone] = useState(isOnPhone);
  return (
    <div className="space-y-4 text-center">
      {/* A phone can't scan its own screen. */}
      {!isPhone && (
        <div className="mx-auto w-fit rounded-xl bg-white p-4">
          <QRCodeSVG value={uri} size={224} title={tr("WalletConnect code")} />
        </div>
      )}
      <p className="text-[0.9375rem] text-soft">
        {isPhone
          ? tr("Agree in your wallet's app, then come back here.")
          : tr("Scan this with the wallet app on your phone.")}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {isPhone && (
          <>
            <a
              href={`https://metamask.app.link/wc?uri=${encodeURIComponent(uri)}`}
              className={primaryButton}
            >
              {tr("Open MetaMask")}
            </a>
            <a href={uri} className={secondaryButton}>
              {tr("Another wallet app")}
            </a>
          </>
        )}
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(uri).then(
              () => setCopied(true),
              () => setCopied(false)
            );
          }}
          className={secondaryButton}
        >
          {copied ? tr("Copied") : tr("Copy link")}
        </button>
      </div>
    </div>
  );
}

/** For someone without a wallet: where to get one, and how to come back with it. */
function GetWallet({ message }: { message: string }) {
  const tr = useTr();
  // A phone's browser can't hold a wallet. There, the page has to be opened inside the app.
  const [isPhone] = useState(isOnPhone);
  const { host, pathname } = window.location;
  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-edge bg-ground p-4 text-[0.9375rem]">
      <p role="alert" className="font-medium text-ink">
        {tr.any(message)}
      </p>
      <p className="text-soft">
        {isPhone
          ? tr("Get the free MetaMask app, then open Folioheron inside it.")
          : tr(
              "MetaMask is free. Once it's installed and set up, reload this page and connect again."
            )}
      </p>
      <div className="flex flex-wrap gap-2">
        <a
          href="https://metamask.io/download"
          target="_blank"
          rel="noreferrer"
          className={primaryButton}
        >
          {isPhone ? tr("Get MetaMask") : tr("Install MetaMask")}
        </a>
        {isPhone ? (
          <a href={`https://metamask.app.link/dapp/${host}${pathname}`} className={secondaryButton}>
            {tr("Open in MetaMask")}
          </a>
        ) : (
          <button onClick={() => window.location.reload()} className={secondaryButton}>
            {tr("Reload page")}
          </button>
        )}
      </div>
    </div>
  );
}

const DEMO_FACTS: Array<{ icon: IconName; text: string }> = [
  { icon: "stack", text: "The coins are pretend, so you can't lose or spend any money." },
  { icon: "lock", text: "Nothing to install. No name, email or password needed." },
  {
    icon: "eye",
    text: "Everything is open for a week. To keep what you made, add your email address before then.",
  },
];

/** What the demo is, for someone who may never have heard of a wallet. */
function DemoWallet({ onClose }: { onClose: () => void }) {
  const tr = useTr();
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
        {tr.rich(
          "Folioheron shows what people's digital coins are worth. Many people sign in with their own <0>wallet</0>, an app that keeps your coins. For the demo, we lend you a practice one.",
          (s) => (
            <b className="font-semibold text-ink">{s}</b>
          )
        )}
      </p>
      <ul className="space-y-3">
        {DEMO_FACTS.map(({ icon, text }) => (
          <li key={text} className="flex gap-3">
            <Icon name={icon} className="mt-0.5 h-6 w-6 text-accent" />
            {tr(text)}
          </li>
        ))}
      </ul>
      <details className="rounded-2xl border border-edge bg-ground p-4 text-[0.9375rem]">
        <summary className="cursor-pointer font-medium">
          {tr("What happens when I open it?")}
        </summary>
        <p className="mt-3 text-soft">
          {tr(
            "With your own wallet, you'd be asked to approve the message below to sign in. The practice wallet does that for you."
          )}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <Icon name="wallet" className="h-7 w-7 text-accent" />
          <div className="min-w-0">
            <p className="font-medium">{tr("Demo wallet")}</p>
            <p className="font-mono text-sm text-mute">
              {wallet ? formatAddress(wallet.address) : "0x..."}
            </p>
          </div>
        </div>
        <p className="mt-3 border-t border-line pt-3">{SIGN_IN_STATEMENT}</p>
      </details>
      {(failed || error?.from === "demo") && (
        <Notice tone="error">
          {error?.message ?? tr("The demo wallet couldn't be made. Reload the page and try again.")}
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
          {tr("Open the demo")}
        </button>
        <button onClick={onClose} className={secondaryButton}>
          {tr("Cancel")}
        </button>
      </div>
    </div>
  );
}

/** Sign in with a code from an email: first the address, then the code. */
export function EmailSignIn({
  adds,
  hint,
  onDone,
}: {
  adds: boolean;
  /** What follows from it, in place of the usual sentence. */
  hint?: string;
  onDone: () => void;
}) {
  const tr = useTr();
  const { busy, error, clearError, askForCode, signInWithCode } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  // Never ticked in advance: news is for who asks for it.
  const [news, setNews] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const id = useId();
  const isBusy = busy === "email";
  const problem = error?.from === "email" && <Notice tone="error">{tr.any(error.message)}</Notice>;

  if (!isSent) {
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await askForCode(email)) setIsSent(true);
        }}
        className="space-y-3"
      >
        <label htmlFor={id} className="block font-medium">
          {tr("Your email address")}
        </label>
        <input
          id={id}
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
        <label className="flex cursor-pointer items-center gap-3 py-1 text-[0.9375rem] text-soft">
          <input
            type="checkbox"
            checked={news}
            onChange={(e) => setNews(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-accent"
          />
          {tr("Send me news from Folioheron.")}
        </label>
        <button type="submit" disabled={busy !== null} className={`${primaryButton} w-full`}>
          {isBusy && <Spinner />}
          {tr("Email me a code")}
        </button>
        {problem}
        <p className="text-[0.9375rem] text-mute">
          {hint ??
            (adds
              ? tr("After this, you can sign in with your email address too.")
              : tr(
                  "No password to remember. If you have an account with a wallet, sign in with that first, then add your email address in Settings."
                ))}
        </p>
      </form>
    );
  }
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (await signInWithCode({ email, code, news }, adds)) onDone();
      }}
      className="space-y-3"
    >
      <p className="text-soft">
        {tr.rich("We sent a code to <0></0>. It can take a minute.", () => (
          <b className="break-all font-semibold text-ink">{email.trim()}</b>
        ))}
      </p>
      <p className="rounded-xl bg-raised p-3 text-[0.9375rem] text-soft">
        {tr(
          "Can't find it? Look in your spam or junk folder, and mark it there as not spam. Then the next one arrives in your inbox."
        )}
      </p>
      <label htmlFor={id} className="block font-medium">
        {tr("The 6 digits")}
      </label>
      <input
        id={id}
        key="code"
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]{6,7}"
        maxLength={7}
        required
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className={`${inputClass} text-center font-mono text-2xl tracking-[0.3em]`}
      />
      <button type="submit" disabled={busy !== null} className={`${primaryButton} w-full`}>
        {isBusy && <Spinner />}
        {adds ? tr("Add it") : tr("Sign in")}
      </button>
      {problem}
      <button
        type="button"
        onClick={() => {
          clearError();
          setCode("");
          setIsSent(false);
        }}
        className={linkClass}
      >
        {tr("Another address, or a new code")}
      </button>
    </form>
  );
}

/** With `adds`, for someone who is signed in and wants another way to do that. */
export function SignInModal({
  isDemo = false,
  adds,
  onClose,
}: {
  isDemo?: boolean;
  adds?: "email" | "wallet";
  onClose: () => void;
}) {
  const tr = useTr();
  const { busy, error, clearError, pairingUri, cancelPairing, signInWithWallet, hasEmail, offer } =
    useAuth();

  const [showsDemo, setShowsDemo] = useState(isDemo);
  const title = showsDemo
    ? tr("Try the demo")
    : offer
      ? tr("You have two accounts")
      : adds === "email"
        ? tr("Add an email address")
        : adds
          ? tr("Connect a wallet")
          : tr("Sign in");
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
    <Dialog title={title} onClose={close}>
      {showsDemo ? (
        <DemoWallet onClose={close} />
      ) : offer ? (
        <JoinAccounts offer={offer} onClose={close} />
      ) : adds === "email" ? (
        <EmailSignIn adds onDone={onClose} />
      ) : (
        <>
          {hasEmail && !adds && !pairingUri && (
            <>
              <EmailSignIn adds={false} onDone={onClose} />
              <p className="my-5 flex items-center gap-3 text-[0.9375rem] text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                {tr("or with your wallet")}
              </p>
            </>
          )}
          {pairingUri && <PairingCode uri={pairingUri} />}
          <div className={pairingUri ? "hidden" : "space-y-3"}>
            {WALLETS.map((wallet) => (
              <button
                key={wallet.id}
                onClick={async () => {
                  if (await signInWithWallet(wallet.id, Boolean(adds))) onClose();
                }}
                disabled={busy !== null}
                className={walletButton}
              >
                <Icon name={wallet.icon} className="h-7 w-7 text-accent" />
                <span className="flex-1">
                  <span className="block font-medium text-ink">{wallet.name}</span>
                  <span className="block text-[0.9375rem] text-mute">
                    {busy === wallet.id ? tr("Continue in your wallet...") : tr(wallet.description)}
                  </span>
                </span>
                {busy === wallet.id && <Spinner />}
              </button>
            ))}
            {isDemoAvailable && !adds && (
              <button
                onClick={() => setShowsDemo(true)}
                disabled={busy !== null}
                className={walletButton}
              >
                <Icon name="eye" className="h-7 w-7 text-accent" />
                <span className="flex-1">
                  <span className="block font-medium text-ink">{tr("Try the demo")}</span>
                  <span className="block text-[0.9375rem] text-mute">
                    {tr("Pretend coins. You don't need a wallet")}
                  </span>
                </span>
              </button>
            )}
          </div>
          {error?.from === "noWallet" && <GetWallet message={tr.any(error.message)} />}
          {error?.from === "wallet" && (
            <div className="mt-4">
              <Notice tone="error">{tr.any(error.message)}</Notice>
            </div>
          )}
          <p className="mt-4 text-center text-[0.9375rem] text-mute">
            {tr(
              "With a wallet, you sign a message to prove it's yours. It's free and moves no funds."
            )}
          </p>
          <p className="mt-2 text-center text-[0.9375rem]">
            <Link href="/help" onClick={close} className={linkClass}>
              {tr("What is a wallet?")}
            </Link>
          </p>
        </>
      )}
    </Dialog>
  );
}

export function SignInButton({ size = "md", label }: { size?: "md" | "lg"; label?: string }) {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`${primaryButton} ${size === "lg" ? "px-6 py-3 text-base" : ""}`}
      >
        {label ?? tr("Sign in")}
      </button>
      {open && <SignInModal onClose={() => setOpen(false)} />}
    </>
  );
}

export function DemoButton() {
  const tr = useTr();
  const [open, setOpen] = useState(false);
  if (!isDemoAvailable) return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={`${secondaryButton} px-6 py-3 text-base`}>
        {tr("Try the demo")}
      </button>
      {open && <SignInModal isDemo onClose={() => setOpen(false)} />}
    </>
  );
}

/** For a button that needs an account: do it, or ask to sign in first. */
export function useSignInFirst() {
  const { status } = useSession();
  const [open, setOpen] = useState(false);
  return {
    isSignedIn: status === "authenticated",
    first: (action: () => void) => (status === "authenticated" ? action() : setOpen(true)),
    signIn: open && <SignInModal onClose={() => setOpen(false)} />,
  };
}

/** What an account adds, on a page that works without one. */
export function LookingAround() {
  const tr = useTr();
  const { status } = useSession();
  if (status !== "unauthenticated") return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-panel px-5 py-4">
      <p className="text-soft">
        {tr("Look around freely. Sign in to star coins, set alerts and keep a portfolio.")}
      </p>
      <SignInButton />
    </div>
  );
}

/**
 * Wait until it is known whether someone is signed in, for a page that works both ways. `known` is
 * what the server already read for someone who isn't (see lib/first-look.ts).
 */
export function OpenToAll({
  known,
  children,
}: {
  known?: DehydratedState;
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  if (session || status !== "loading") {
    return <HydrationBoundary state={session ? undefined : known}>{children}</HydrationBoundary>;
  }
  return (
    <div className="flex justify-center py-24">
      <Spinner />
    </div>
  );
}

/** Who is signed in, and the way out. `stacked` fits it into the narrow bar on the left. */
export function AccountMenu({ stacked = false }: { stacked?: boolean }) {
  const tr = useTr();
  const { data: session, status } = useSession();
  const { signOut, openDemoDialog } = useAuth();
  const ensName = useEnsName();

  if (status === "loading") return <Spinner />;
  if (!session) return <SignInButton />;
  const { isDemo, demoEnds, address, email } = session.user;
  const name = ensName ?? (address ? formatAddress(address) : email);
  const label = isDemo ? tr("Leave demo") : tr("Sign out");
  // A demo from before it could be kept has nothing to ask about.
  const leave = isDemo && demoEnds ? () => openDemoDialog("leave") : signOut;

  if (stacked) {
    return (
      <div className="flex w-full flex-col items-center gap-1 px-1 text-sm">
        <span className="max-w-full truncate text-soft" title={address ?? email ?? undefined}>
          {isDemo
            ? tr("Demo wallet")
            : (ensName ??
              (address ? `${address.slice(0, 4)}...${address.slice(-4)}` : email?.split("@")[0]))}
        </span>
        <button
          onClick={leave}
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
        {isDemo ? tr("Demo wallet") : name}
      </span>
      <button onClick={leave} className={quietButton}>
        <Icon name="exit" />
        {label}
      </button>
    </div>
  );
}

/** Wrap a page that only makes sense for someone who is signed in. */
export function RequireSession({ children }: { children: React.ReactNode }) {
  const tr = useTr();
  const { data: session, status } = useSession();
  // While it is only being refreshed there is one, and the page keeps what someone was doing.
  if (status === "loading" && !session) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }
  if (status === "unauthenticated") {
    return (
      <div className={`${cardClass} mx-auto mt-6 max-w-lg p-8 text-center sm:p-10`}>
        <h1 className="text-xl font-semibold text-ink">{tr("Sign in to see this page")}</h1>
        <p className="mt-2 text-mute">
          {isDemoAvailable
            ? tr("Or try everything first with a demo wallet.")
            : tr("Folioheron reads your balances. It can never move your funds.")}
        </p>
        <div className="mt-6 flex flex-wrap items-start justify-center gap-3">
          <SignInButton size="lg" />
          <DemoButton />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
