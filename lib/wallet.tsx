"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { createPublicClient, getAddress, http, type Address } from "viem";
import { mainnet } from "viem/chains";
import { createSiweMessage } from "viem/siwe";

export type ConnectorId = "injected" | "walletConnect";

interface EIP1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  disconnect?: () => Promise<void>;
}

interface AuthContextValue {
  /** What is happening right now, for buttons and spinners. */
  busy: ConnectorId | "demo" | null;
  /** What went wrong last, and which way in it belongs to. */
  error: { from: "wallet" | "demo"; message: string } | null;
  clearError: () => void;
  signInWithWallet: (connector: ConnectorId) => Promise<boolean>;
  signInToDemo: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "";
export const isDemoAvailable = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

async function getProvider(connector: ConnectorId): Promise<EIP1193Provider> {
  if (connector === "injected") {
    const provider = (window as unknown as { ethereum?: EIP1193Provider }).ethereum;
    if (!provider)
      throw new Error(
        "No wallet found in this browser. Install MetaMask, or open this page in the MetaMask app."
      );
    return provider;
  }

  const { EthereumProvider } = await import("@walletconnect/ethereum-provider");
  const provider = await EthereumProvider.init({
    projectId: walletConnectProjectId,
    chains: [1],
    showQrModal: true,
    // Signing in is all Nexus ever asks a wallet for.
    methods: ["personal_sign"],
    events: ["chainChanged", "accountsChanged"],
    metadata: {
      name: "Nexus Portfolio",
      description: "Ethereum portfolio tracker",
      url: window.location.origin,
      icons: [],
    },
  });
  await provider.enable();
  return provider as unknown as EIP1193Provider;
}

/** Wallets report a declined request with code 4001. */
function readableError(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err && err.code === 4001) {
    return "You declined the request in your wallet.";
  }
  return err instanceof Error && err.message ? err.message : "Sign-in failed. Try again.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [busy, setBusy] = useState<AuthContextValue["busy"]>(null);
  const [error, setError] = useState<AuthContextValue["error"]>(null);

  const signInWithWallet = useCallback(async (connector: ConnectorId) => {
    setBusy(connector);
    setError(null);
    let provider: EIP1193Provider | null = null;
    try {
      provider = await getProvider(connector);
      const accounts = (await provider.request({ method: "eth_requestAccounts" })) as string[];
      if (!accounts?.[0]) throw new Error("Your wallet didn't share an account.");
      const address = getAddress(accounts[0]);

      const nonceResponse = await fetch("/api/auth/nonce");
      if (!nonceResponse.ok) throw new Error("Sign-in isn't available right now. Try again soon.");
      const { nonce } = (await nonceResponse.json()) as { nonce: string };

      const message = createSiweMessage({
        domain: window.location.host,
        address,
        statement: "Sign in to Nexus. This is free and moves no funds.",
        uri: window.location.origin,
        version: "1",
        chainId: 1,
        nonce,
      });
      const signature = (await provider.request({
        method: "personal_sign",
        params: [message, address],
      })) as string;

      const result = await signIn("ethereum", { message, signature, redirect: false });
      if (!result?.ok) throw new Error("That signature wasn't accepted. Try again.");
      return true;
    } catch (err) {
      setError({ from: "wallet", message: readableError(err) });
      return false;
    } finally {
      // The session cookie takes over from here, so the pairing isn't needed any more.
      if (connector === "walletConnect") provider?.disconnect?.().catch(() => undefined);
      setBusy(null);
    }
  }, []);

  const signInToDemo = useCallback(async () => {
    setBusy("demo");
    setError(null);
    try {
      const result = await signIn("demo", { redirect: false });
      if (!result?.ok) throw new Error("The demo couldn't start. Try again.");
      return true;
    } catch (err) {
      setError({ from: "demo", message: readableError(err) });
      return false;
    } finally {
      setBusy(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      busy,
      error,
      clearError: () => setError(null),
      signInWithWallet,
      signInToDemo,
      signOut: async () => {
        await signOut({ redirect: false });
      },
    }),
    [busy, error, signInWithWallet, signInToDemo]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const ensClient = createPublicClient({ chain: mainnet, transport: http() });

/** The signed-in wallet's ENS name, once it is known. */
export function useEnsName(): string | null {
  const { data: session } = useSession();
  const address = session && !session.user.isDemo ? session.user.address : null;
  const [ensName, setEnsName] = useState<string | null>(null);

  useEffect(() => {
    setEnsName(null);
    if (!address) return;
    let cancelled = false;
    ensClient
      .getEnsName({ address: address as Address })
      .then((name) => {
        if (!cancelled) setEnsName(name);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [address]);

  return ensName;
}
