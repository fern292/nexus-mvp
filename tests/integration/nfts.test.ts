import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createUser, fake, setUpTestWorld } from "../support/setup";

const session = vi.hoisted(() => ({ user: null as null | { id: string; isDemo: boolean } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.user && session }));

import { GET as readPicture } from "@/app/api/nfts/picture/route";
import { GET as readNfts } from "@/app/api/wallets/[id]/nfts/route";

setUpTestWorld();

const APES = "0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D";
const THUMB = "https://res.cloudinary.com/alchemyapi/image/upload/thumbnailv2/eth-mainnet/c7099a";
const nft = (tokenId: string, name: string | null, more = {}, contract = {}) => ({
  contract: { address: APES, name: "Apes", isSpam: false, ...contract },
  tokenId,
  name,
  balance: "1",
  image: { thumbnailUrl: THUMB },
  ...more,
});
const read = async (id: string, status = 200) => {
  const request = new NextRequest("https://nexus.test/");
  const res = await readNfts(request, { params: Promise.resolve({ id }) });
  expect(res.status).toBe(status);
  return (await res.json()).data;
};

let user: Awaited<ReturnType<typeof createUser>>;
beforeEach(async () => {
  user = await createUser();
  session.user = { id: user.id, isDemo: false };
  process.env.ALCHEMY_API_KEY = "secret-key";
});
afterEach(() => {
  delete process.env.ALCHEMY_API_KEY;
  vi.unstubAllGlobals();
});

it("lists what a wallet has on every network, without the junk", async () => {
  fake.state.nfts = {
    ethereum: [
      nft("1234", "Ape #1234"),
      nft("5", null, { balance: "3", image: { thumbnailUrl: "https://evil.example/track.png" } }),
      nft("6", "Claim at www.free-eth.example"),
      nft("7", "Junk", {}, { isSpam: true }),
    ],
    polygon: [nft("9", "Ticket")],
  };
  for (const keepsJunk of [false, true]) {
    fake.state.keepsJunk = keepsJunk;
    const { nfts, unread, hasMore } = await read(user.walletId);
    expect(nfts.map((n: { name: string }) => n.name)).toEqual(["Ape #1234", "#5", "Ticket"]);
    expect(nfts[0]).toMatchObject({
      collection: "Apes",
      network: "Ethereum",
      picture: `/api/nfts/picture?of=${encodeURIComponent(THUMB)}`,
      link: `https://opensea.io/assets/ethereum/${APES.toLowerCase()}/1234`,
    });
    // A picture anywhere else would tell its sender who looked.
    expect(nfts[1]).toMatchObject({ amount: 3, picture: null });
    expect(nfts[2].link).toContain("/matic/");
    expect({ unread, hasMore }).toEqual({ unread: [], hasMore: false });
  }
});

it("asks again when it was too much at once", async () => {
  fake.state.nfts = { polygon: [nft("9", "Ticket")] };
  fake.state.alchemyBusy = 9;
  expect(await read(user.walletId)).toMatchObject({ nfts: [{ name: "Ticket" }], unread: [] });
  expect(fake.state.alchemyBusy).toBe(0);
});

it("says what it couldn't read, and stops at some point", async () => {
  fake.state.nfts.ethereum = Array.from({ length: 150 }, (_, i) => nft(String(i), `Ape ${i}`));
  fake.state.unreachable.add("base");
  const { nfts, unread, hasMore } = await read(user.walletId);
  expect(nfts).toHaveLength(100);
  expect(hasMore).toBe(true);
  expect(unread).toEqual(["Base"]);
  for (const n of ["ethereum", "arbitrum", "optimism", "polygon", "bsc", "avax"])
    fake.state.unreachable.add(n);
  await read(user.walletId, 502);
});

it("only shows someone's own wallets, and needs a key", async () => {
  session.user = {
    id: (await createUser("0x4444444444444444444444444444444444444444")).id,
    isDemo: false,
  };
  await read(user.walletId, 404);
  session.user = { id: user.id, isDemo: false };
  delete process.env.ALCHEMY_API_KEY;
  await read(user.walletId, 503);
});

it("passes on pictures from Alchemy's copies and nothing else", async () => {
  const ask = vi.fn(async () => new Response("png", { headers: { "content-type": "image/png" } }));
  vi.stubGlobal("fetch", ask);
  const get = (url: string) =>
    readPicture(new NextRequest(`https://nexus.test/?of=${encodeURIComponent(url)}`));
  const good = await get(THUMB);
  expect(good.status).toBe(200);
  expect(good.headers.get("content-type")).toBe("image/png");
  ask.mockClear();
  for (const url of [
    "https://evil.example/a.png",
    "http://169.254.169.254/latest",
    `${THUMB}/../../../../../other/image/upload/a`,
    `${THUMB}?x=1`,
    "https://nft-cdn.alchemy.com.evil.example/eth-mainnet/a",
    "",
  ]) {
    expect((await get(url)).status).toBe(404);
  }
  expect(ask).not.toHaveBeenCalled();
  ask.mockResolvedValue(new Response("<svg/>", { headers: { "content-type": "image/svg+xml" } }));
  expect((await get(THUMB)).status).toBe(404);
});
