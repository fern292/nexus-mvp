import { expect, it, vi } from "vitest";
import { PairingCancelled, pairPhoneWallet } from "@/lib/walletconnect";

const ADDRESS = "0xAbC0000000000000000000000000000000000001";

function fakeProvider(accounts = [`eip155:1:${ADDRESS}`]) {
  let show: (uri: string) => void = () => undefined;
  let approve: () => void = () => undefined;
  const approved = new Promise<void>((resolve) => (approve = resolve));
  const provider = {
    on: vi.fn((_event: string, listener: (uri: string) => void) => void (show = listener)),
    removeListener: vi.fn(),
    connect: vi.fn(async () => {
      show("wc:test");
      await approved;
      return { namespaces: { eip155: { accounts } } };
    }),
    request: vi.fn(async () => "0xsigned"),
    disconnect: vi.fn(async () => undefined),
  };
  return { provider: provider as never, calls: provider, approve };
}

it("shows the code, then signs with the account the phone shared", async () => {
  const { provider, calls, approve } = fakeProvider();
  const onUri = vi.fn();
  const pairing = pairPhoneWallet(provider, onUri, new AbortController().signal);
  await vi.waitFor(() => expect(onUri).toHaveBeenCalledWith("wc:test"));
  approve();

  const wallet = await pairing;
  expect(wallet.address).toBe(ADDRESS);
  expect(await wallet.sign("hello", ADDRESS)).toBe("0xsigned");
  expect(calls.request).toHaveBeenCalledWith(
    { method: "personal_sign", params: ["hello", ADDRESS] },
    "eip155:1"
  );
});

it("asks the wallet for nothing but signatures", async () => {
  const { provider, calls, approve } = fakeProvider();
  approve();
  await pairPhoneWallet(provider, vi.fn(), new AbortController().signal);
  const [[request]] = calls.connect.mock.calls as unknown as [
    [{ optionalNamespaces: { eip155: { methods: string[] } } }],
  ];
  expect(request.optionalNamespaces.eip155.methods).toEqual(["personal_sign"]);
});

it("stops waiting when the window is closed, and drops a late connection", async () => {
  const { provider, calls, approve } = fakeProvider();
  const abort = new AbortController();
  const pairing = pairPhoneWallet(provider, vi.fn(), abort.signal);
  abort.abort();
  await expect(pairing).rejects.toBeInstanceOf(PairingCancelled);
  approve();
  await vi.waitFor(() => expect(calls.disconnect).toHaveBeenCalled());
});

it("explains when the phone shares no Ethereum account", async () => {
  const { provider, approve } = fakeProvider(["eip155:137:0x1"]);
  approve();
  await expect(pairPhoneWallet(provider, vi.fn(), new AbortController().signal)).rejects.toThrow(
    "didn't share an Ethereum account"
  );
});
