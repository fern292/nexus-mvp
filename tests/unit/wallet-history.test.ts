import { expect, it } from "vitest";
import { findTrades, toSteps, type Transfer } from "@/lib/wallet-history";

const ME = "0x00000000000000000000000000000000000000aa";
const OTHER = "0x00000000000000000000000000000000000000bb";
const POOL = "0x00000000000000000000000000000000000000cc";
const LINK = "0x514910771af9ca656af840dff83e8264ecf986ca";
const USDC = "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48";
const WETH = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
const names = new Map([
  ["native", "ETH"],
  [LINK, "LINK"],
]);

let count = 0;
/** One movement, as a contract or null for ETH, and an amount of whole coins. */
const move = (
  hash: string,
  from: string,
  to: string,
  token: string | null,
  amount: number,
  category: Transfer["category"] = token ? "erc20" : "external"
): Transfer => {
  const decimals = token === USDC ? 6 : 18;
  const value = BigInt(Math.round(amount * 1e6)) * BigInt(10) ** BigInt(decimals - 6);
  return {
    blockNum: `0x${(++count).toString(16)}`,
    hash,
    from,
    to,
    category,
    asset: null,
    rawContract: {
      value: `0x${value.toString(16)}`,
      address: token,
      decimal: `0x${decimals.toString(16)}`,
    },
    metadata: { blockTimestamp: "2025-03-14T23:59:59.000Z" },
  };
};
const find = (...transfers: Transfer[]) =>
  findTrades(ME, toSteps(ME, transfers), names, new Set([ME, OTHER]));

it("reads a purchase with dollar coins, and one with ETH that gave some back", () => {
  const { trades, received, left } = find(
    move("a", ME, POOL, USDC, 100),
    move("a", POOL, ME, LINK, 10),
    move("b", ME, POOL, null, 1),
    move("b", POOL, ME, null, 0.25, "internal"),
    move("b", POOL, ME, LINK, 90)
  );
  const day = "2025-03-14";
  expect(trades).toEqual([
    { kind: "BUY", day, symbol: "LINK", contract: LINK, amount: 10, usd: 100 },
    { kind: "SELL", day, symbol: "ETH", contract: "native", amount: 0.75, usd: null },
    { kind: "BUY", day, symbol: "LINK", contract: LINK, amount: 90, usd: null },
  ]);
  expect([received, left]).toEqual([[], []]);
});

it("reads a sale, with wrapped ETH as ETH", () => {
  expect(
    find(
      move("a", ME, POOL, LINK, 10),
      move("a", POOL, ME, USDC, 150),
      move("b", ME, POOL, WETH, 1),
      move("b", POOL, ME, USDC, 2000)
    ).trades
  ).toMatchObject([
    { kind: "SELL", symbol: "LINK", usd: 150 },
    { kind: "SELL", symbol: "ETH", contract: "native", usd: 2000 },
  ]);
});

it("doesn't take moving, wrapping or tokens nobody knows for a purchase", () => {
  const fakeDollars = "0x00000000000000000000000000000000000000dd";
  const { trades, received, moves, left } = find(
    move("wrap", ME, WETH, null, 1),
    move("unwrap", WETH, ME, null, 1, "internal"),
    move("swap of dollars", ME, POOL, USDC, 5),
    move("own", OTHER, ME, LINK, 5),
    move("self", ME, ME, null, 5),
    move("sent", ME, POOL, LINK, 1),
    move("spam", POOL, ME, fakeDollars, 5000),
    move("deposit", ME, POOL, LINK, 1),
    move("deposit", POOL, ME, fakeDollars, 1),
    move("came in", POOL, ME, LINK, 7)
  );
  expect(trades).toEqual([]);
  expect(received).toMatchObject([{ kind: "BUY", symbol: "LINK", amount: 7, usd: null }]);
  expect(moves).toMatchObject([{ symbol: "LINK", amount: 5, from: OTHER, to: ME }]);
  expect(left.map((l) => l.count)).toEqual([1, 2]);
});

it("takes lending and borrowing for neither a purchase nor a sale", () => {
  const OWED_USDC = "0x72e95b8931767c79ba4eee721354d6e99a61d004";
  const NOBODY = "0x0000000000000000000000000000000000000000";
  const owed = (hash: string, from: string, to: string, amount: number) => {
    const transfer = move(hash, from, to, USDC, amount);
    return { ...transfer, rawContract: { ...transfer.rawContract, address: OWED_USDC } };
  };
  const { trades, received, left } = find(
    // Lent out: what Aave gives for it has the coin's own key by now.
    move("a", ME, POOL, LINK, 10),
    move("a", NOBODY, ME, LINK, 10),
    // A little interest that comes with it is too little to be anything.
    move("b", ME, POOL, LINK, 10),
    move("b", NOBODY, ME, LINK, 10.000001),
    // Borrowed, and paid back.
    move("c", POOL, ME, USDC, 100),
    owed("c", NOBODY, ME, 100),
    move("d", ME, POOL, USDC, 100),
    owed("d", ME, NOBODY, 100)
  );
  expect([trades, received, left]).toEqual([[], [], []]);
  // Borrowed dollars that buy something in the same transaction are a purchase like any other.
  const bought = find(owed("e", NOBODY, ME, 80), move("e", POOL, ME, LINK, 10));
  expect(bought.trades).toMatchObject([{ kind: "BUY", contract: LINK, amount: 10, usd: 80 }]);
});
