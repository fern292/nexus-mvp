import type UniversalProvider from "@walletconnect/universal-provider";

const ETHEREUM = "eip155:1";

type Provider = Pick<
  UniversalProvider,
  "on" | "removeListener" | "connect" | "request" | "disconnect"
>;

export interface PhoneWallet {
  /** As the wallet reports it, so casing varies. */
  address: string;
  sign: (message: string, address: string) => Promise<string>;
  disconnect: () => Promise<void>;
}

export class PairingCancelled extends Error {}

export async function initWalletConnect(projectId: string): Promise<Provider> {
  const { UniversalProvider } = await import("@walletconnect/universal-provider");
  return UniversalProvider.init({
    projectId,
    metadata: {
      name: "Nexus Portfolio",
      description: "Ethereum portfolio tracker",
      url: window.location.origin,
      icons: [],
    },
  });
}

/**
 * Pair with a wallet on a phone. `onUri` gets the link to show as a QR code, and aborting
 * `signal` gives up. The only thing the wallet is ever asked for is a signature.
 */
export async function pairPhoneWallet(
  provider: Provider,
  onUri: (uri: string) => void,
  signal: AbortSignal
): Promise<PhoneWallet> {
  const cancelled = new Promise<never>((_, reject) => {
    const cancel = () => reject(new PairingCancelled());
    if (signal.aborted) cancel();
    else signal.addEventListener("abort", cancel, { once: true });
  });
  const disconnect = () => provider.disconnect().catch(() => undefined);

  provider.on("display_uri", onUri);
  try {
    const pairing = provider.connect({
      optionalNamespaces: {
        eip155: {
          chains: [ETHEREUM],
          methods: ["personal_sign"],
          events: ["accountsChanged", "chainChanged"],
        },
      },
    });
    // Scanning after giving up must not leave a connection behind.
    pairing.then(() => (signal.aborted ? disconnect() : undefined)).catch(() => undefined);

    const session = await Promise.race([pairing, cancelled]);
    // Accounts look like "eip155:1:0xabc...".
    const account = session?.namespaces.eip155?.accounts.find((a) => a.startsWith(`${ETHEREUM}:`));
    if (!account) {
      await disconnect();
      throw new Error("Your wallet didn't share an Ethereum account.");
    }

    return {
      address: account.slice(ETHEREUM.length + 1),
      sign: (message, address) =>
        Promise.race([
          provider.request<string>(
            { method: "personal_sign", params: [message, address] },
            ETHEREUM
          ),
          cancelled,
        ]),
      disconnect,
    };
  } finally {
    provider.removeListener("display_uri", onUri);
  }
}
