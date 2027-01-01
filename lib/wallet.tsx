"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { signIn, signOut, useSession } from "next-auth/react";
import { forgetThisDevice } from "@/lib/push-client";
import { getAddress } from "viem";
import { createSiweMessage } from "viem/siwe";
import { api, type JoinOffer } from "@/lib/client-api";
import { initWalletConnect, PairingCancelled, pairPhoneWallet } from "@/lib/walletconnect";

export type ConnectorId = "injected" | "walletConnect";

interface EIP1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

interface AuthContextValue {
  /** What is happening right now, for buttons and spinners. */
  busy: ConnectorId | "demo" | "email" | null;
  /** What went wrong last, and which way in it belongs to. */
  error: { from: "wallet" | "noWallet" | "demo" | "email"; message: string } | null;
  clearError: () => void;
  /** The link a phone wallet has to open, while one is being paired. */
  pairingUri: string | null;
  /** Stop waiting for a phone wallet. */
  cancelPairing: () => void;
  /** With `adds`, the wallet becomes a way in to the account that is open now. */
  signInWithWallet: (connector: ConnectorId, adds?: boolean) => Promise<boolean>;
  /** Sign in with a wallet from `createDemoWallet`. */
  signInToDemo: (wallet: Signer) => Promise<boolean>;
  /** Whether codes can be sent to an email address. */
  hasEmail: boolean;
  /** Have a code sent. */
  askForCode: (email: string) => Promise<boolean>;
  signInWithCode: (
    proof: { email: string; code: string; news: boolean },
    adds?: boolean
  ) => Promise<boolean>;
  /** What was added opens another account, which can be joined to this one. */
  offer: JoinOffer | null;
  /** Do that. Throws when it can't be done. */
  joinAccounts: (offer: JoinOffer) => Promise<void>;
  signOut: () => Promise<void>;
  /** The question that is open about the demo. See components/DemoDialogs.tsx. */
  demoDialog: "keep" | "leave" | null;
  openDemoDialog: (which: "keep" | "leave" | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const SIGN_IN_STATEMENT = "Sign in to Folioheron. This is free and moves no funds.";
export const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "";
export const isDemoAvailable = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export interface Signer {
  address: string;
  sign: (message: string, address: string) => Promise<string>;
  disconnect?: () => Promise<void>;
}

/** There is no wallet in this browser yet, so the way to get one is shown instead. */
class NoWallet extends Error {}

async function connectBrowserWallet(): Promise<Signer> {
  const provider = (window as unknown as { ethereum?: EIP1193Provider }).ethereum;
  if (!provider) {
    throw new NoWallet("There's no wallet in this browser yet.");
  }
  const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
  if (!accounts?.[0]) throw new Error("Your wallet didn't share an account.");
  return {
    address: accounts[0],
    sign: async (message, address) =>
      (await provider.request({ method: "personal_sign", params: [message, address] })) as string,
  };
}

/**
 * A wallet for the demo, made up in this browser and forgotten when the page closes. Its key only
 * ever signs the one message that opens the demo.
 */
export async function createDemoWallet(): Promise<Signer> {
  const { generatePrivateKey, privateKeyToAccount } = await import("viem/accounts");
  const account = privateKeyToAccount(generatePrivateKey());
  return { address: account.address, sign: (message) => account.signMessage({ message }) };
}

/** Sign a one-time message with a wallet. */
async function signMessage(signer: Signer) {
  const address = getAddress(signer.address);
  const nonceResponse = await fetch("/api/auth/nonce");
  if (!nonceResponse.ok) throw new Error("Sign-in isn't available right now. Try again soon.");
  const { nonce } = (await nonceResponse.json()) as { nonce: string };

  const message = createSiweMessage({
    domain: window.location.host,
    address,
    statement: SIGN_IN_STATEMENT,
    uri: window.location.origin,
    version: "1",
    chainId: 1,
    nonce,
  });
  return { message, signature: await signer.sign(message, address) };
}

/** Trade a signed message for a session. */
async function signInAs(signer: Signer, provider: "ethereum" | "demo", refused: string) {
  const signed = await signMessage(signer);
  const result = await signIn(provider, { ...signed, redirect: false });
  if (!result?.ok) throw new Error(signInError(result, refused));
}

/** NextAuth answers "CredentialsSignin" for a plain no. Anything else was written for people. */
function signInError(result: { error?: string | null } | undefined, refused: string): string {
  const reason = result?.error;
  return reason && reason !== "CredentialsSignin" ? reason : `${refused} Try again.`;
}

/** Wallets report a declined request with code 4001. */
function readableError(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err && err.code === 4001) {
    return "You declined the request in your wallet.";
  }
  return err instanceof Error && err.message ? err.message : "Sign-in failed. Try again.";
}

export function AuthProvider({
  hasEmail,
  children,
}: {
  hasEmail: boolean;
  children: React.ReactNode;
}) {
  const [busy, setBusy] = useState<AuthContextValue["busy"]>(null);
  const [error, setError] = useState<AuthContextValue["error"]>(null);

  const [demoDialog, openDemoDialog] = useState<AuthContextValue["demoDialog"]>(null);
  const [pairingUri, setPairingUri] = useState<string | null>(null);
  const pairing = useRef<AbortController | null>(null);
  const { update } = useSession();
  const refresh = useRef(update);
  useEffect(() => {
    refresh.current = update;
  }, [update]);
  /** Add what was proven to the open account, then show it in the session. */
  const [offer, setOffer] = useState<JoinOffer | null>(null);
  const addWayIn = useCallback(async (proof: object) => {
    const { offer } = await api<{ offer?: JoinOffer }>("/api/account/ways", "PUT", proof);
    if (offer) setOffer(offer);
    else await refresh.current({});
    return !offer;
  }, []);
  const joinAccounts = useCallback(async ({ ticket }: JoinOffer) => {
    await api("/api/account/join", "POST", { ticket });
    await refresh.current({});
  }, []);
  const cancelPairing = useCallback(() => pairing.current?.abort(), []);

  const signInWithWallet = useCallback(
    async (connector: ConnectorId, adds = false) => {
      setBusy(connector);
      setError(null);
      const abort = new AbortController();
      pairing.current = abort;
      let signer: Signer | null = null;
      try {
        signer =
          connector === "injected"
            ? await connectBrowserWallet()
            : await pairPhoneWallet(
                await initWalletConnect(walletConnectProjectId),
                setPairingUri,
                abort.signal
              );
        setPairingUri(null);
        if (adds) return await addWayIn(await signMessage(signer));
        await signInAs(signer, "ethereum", "That signature wasn't accepted.");
        return true;
      } catch (err) {
        if (!(err instanceof PairingCancelled)) {
          const from = err instanceof NoWallet ? "noWallet" : "wallet";
          setError({ from, message: readableError(err) });
        }
        return false;
      } finally {
        // The session cookie takes over from here, so the pairing isn't needed any more.
        signer?.disconnect?.();
        setPairingUri(null);
        setBusy(null);
      }
    },
    [addWayIn]
  );

  const signInToDemo = useCallback(async (wallet: Signer) => {
    setBusy("demo");
    setError(null);
    try {
      await signInAs(wallet, "demo", "The demo couldn't start.");
      return true;
    } catch (err) {
      setError({ from: "demo", message: readableError(err) });
      return false;
    } finally {
      setBusy(null);
    }
  }, []);

  const withEmail = useCallback(async (step: () => Promise<unknown>) => {
    setBusy("email");
    setError(null);
    try {
      return (await step()) !== false;
    } catch (err) {
      setError({ from: "email", message: readableError(err) });
      return false;
    } finally {
      setBusy(null);
    }
  }, []);
  const askForCode = useCallback(
    (email: string) => withEmail(() => api("/api/auth/email", "POST", { email })),
    [withEmail]
  );
  const signInWithCode = useCallback(
    ({ news, ...proof }: { email: string; code: string; news: boolean }, adds = false) =>
      withEmail(async () => {
        if (adds) return addWayIn({ ...proof, news });
        const result = await signIn("email", {
          ...proof,
          news: news ? "yes" : "",
          redirect: false,
        });
        if (!result?.ok) throw new Error(signInError(result, "That code isn't right."));
      }),
    [withEmail, addWayIn]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      busy,
      error,
      clearError: () => {
        setError(null);
        setOffer(null);
      },
      pairingUri,
      cancelPairing,
      signInWithWallet,
      signInToDemo,
      hasEmail,
      askForCode,
      signInWithCode,
      offer,
      joinAccounts,
      demoDialog,
      openDemoDialog,
      signOut: async () => {
        await forgetThisDevice();
        await signOut({ redirect: false });
      },
    }),
    [
      busy,
      error,
      pairingUri,
      cancelPairing,
      signInWithWallet,
      signInToDemo,
      hasEmail,
      askForCode,
      signInWithCode,
      offer,
      joinAccounts,
      demoDialog,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** The signed-in wallet's ENS name, once it is known. */
export function useEnsName(): string | null {
  const { data: session } = useSession();
  const isOwn = Boolean(session?.user.address && !session.user.isDemo);
  const { data } = useQuery({
    queryKey: ["/api/ens"],
    queryFn: () => api<{ data: { name: string | null } }>("/api/ens"),
    enabled: isOwn,
    staleTime: Infinity,
  });
  return (isOwn && data?.data.name) || null;
}
