import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { findLogo } from "@/lib/logos";
import { COINS, ETH, KNOWN_TOKENS, logoPath } from "@/lib/tokens";

// What the market page last fetched is in the database, which unit tests don't have.
vi.mock("@/lib/market-data", () => ({ marketCoins: async () => [] }));

const MASK = "0x69af81e73a73b40adf4f3d4223cd9b1ece623074";
const EVIL = "0x9999999999999999999999999999999999999999";
const LISTED = "https://assets.coingecko.com/coins/images/1/thumb/mask.png";
const png = () => new Response("png", { headers: { "content-type": "image/png" } });

/** What each address answers. Anything else is a 404. */
let answers: Record<string, () => Response>;
let asked: string[];

beforeEach(() => {
  asked = [];
  const token = { chainId: 1, symbol: "MASK", name: "Mask Network", decimals: 18 };
  const list = [
    { ...token, address: MASK, logoURI: LISTED },
    { ...token, address: EVIL, logoURI: "http://169.254.169.254/secrets.png" },
  ];
  answers = { "https://list.test": () => Response.json({ tokens: list }) };
  vi.stubEnv("TOKEN_LIST_URL", "https://list.test");
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    return answers[url]?.() ?? new Response(null, { status: 404 });
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("comes with a logo for every built-in token", () => {
  for (const { contract, symbol } of [ETH, ...KNOWN_TOKENS, ...COINS]) {
    expect(existsSync(path.join("public", logoPath(contract))), symbol).toBe(true);
  }
});

it("takes the listed logo, large enough to look sharp", async () => {
  answers[LISTED.replace("thumb", "large")] = png;
  expect((await findLogo(MASK))?.type).toBe("image/png");
});

it("falls back to the second source, by the exact address", async () => {
  const second = `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0x69af81e73A73B40adF4f3d4223Cd9b1ECE623074/logo.png`;
  answers[second] = png;
  expect(await findLogo(MASK)).not.toBeNull();
});

it("never asks an address the list made up, and has no logo then", async () => {
  expect(await findLogo(EVIL)).toBeNull();
  expect(asked.some((url) => url.includes("169.254"))).toBe(false);
});

it("doesn't pass on anything that isn't a plain picture", async () => {
  answers[LISTED.replace("thumb", "large")] = () =>
    new Response("<svg/>", { headers: { "content-type": "image/svg+xml" } });
  expect(await findLogo(MASK)).toBeNull();
  expect(await findLogo("../../etc/passwd")).toBeNull();
});
