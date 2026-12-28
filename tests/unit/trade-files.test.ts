import { describe, expect, it } from "vitest";
import { FileProblem, parseTable, readTradeFile } from "@/lib/trade-files";

const file = (...lines: string[]) => readTradeFile(lines.join("\r\n"));

describe("parseTable", () => {
  it("reads quotes, commas and new lines inside cells", () => {
    expect(parseTable('a,"b, ""c""\nd",e\r\n\n,,\nf', ",")).toEqual([
      ["a", 'b, "c"\nd', "e"],
      ["f"],
    ]);
  });
});

describe("Coinbase", () => {
  const top = [
    "",
    "Transactions",
    "User,Someone,1234",
    "ID,Timestamp,Transaction Type,Asset,Quantity Transacted,Price Currency,Price at Transaction,Subtotal,Total (inclusive of fees and/or spread),Fees and/or Spread,Notes",
  ];
  it("reads purchases, sales and conversions, and says what it left out", () => {
    expect(
      file(
        ...top,
        '1,2025-03-04 23:59:00 UTC,Buy,BTC,0.004,USD,"$62,000.00",$248.00,$251.72,$3.72,Bought 0.004 BTC for $251.72 USD',
        '2,2025-05-20 16:45:10 UTC,Advanced Trade Sell,ETH,-1.5,USD,$2000,"-$3,000.00","-$2,990.00",$10.00,Sold 1.5 ETH for 2990 USDC on ETH-USDC at 2000 USDC/ETH',
        '3,2025-05-21 16:45:10 UTC,Convert,ETH,-1,USD,$2000,$2000,$2010,$10,"Converted 1 ETH to 1,200.5 ADA"',
        "4,2025-05-22 16:45:10 UTC,Convert,ETH2,-1,USD,$2000,$2000,$2010,$10,Converted 1 ETH2 to 2010 USDC",
        "5,2025-05-23 16:45:10 UTC,Advanced Trade Buy,SOL,10,USD,$150,$1500,$1505,$5,Bought 10 SOL for 0.6 ETH on SOL-ETH at 0.06 ETH/SOL",
        "6,2025-06-01 08:00:00 UTC,Send,BTC,-0.001,USD,$64000,-$64.00,-$64.00,$0.00,Sent",
        "7,2025-06-01 08:00:00 UTC,Staking Income,ETH,0.003,USD,$1500,$4.50,$4.50,$0.00,",
        "7b,2025-06-02 08:00:00 UTC,Inflation Reward,ATOM,0.5,USD,$0,$0.00,$0.00,$0.00,",
        "7c,2025-06-02 08:00:00 UTC,Rewards Income,USDC,0.5,USD,$1,$0.50,$0.50,$0.00,",
        "8,2025-06-01 08:00:00 UTC,Buy,USDC,100,USD,$1,$100,$100,$0.00,Bought 100 USDC for $100 USD",
        "9,someday,Buy,BTC,1,USD,$1,$100,$100,$0.00,"
      )
    ).toEqual({
      source: "Coinbase",
      isExchange: true,
      trades: [
        { kind: "BUY", day: "2025-03-04", symbol: "BTC", amount: 0.004, usd: 251.72 },
        { kind: "SELL", day: "2025-05-20", symbol: "ETH", amount: 1.5, usd: 2990 },
        { kind: "SELL", day: "2025-05-21", symbol: "ETH", amount: 1, usd: 2010 },
        { kind: "BUY", day: "2025-05-21", symbol: "ADA", amount: 1200.5, usd: 2010 },
        { kind: "SELL", day: "2025-05-22", symbol: "ETH", amount: 1, usd: 2010 },
        { kind: "SELL", day: "2025-05-23", symbol: "ETH", amount: 0.6, usd: 1505 },
        { kind: "BUY", day: "2025-05-23", symbol: "SOL", amount: 10, usd: 1505 },
        { kind: "BUY", isReward: true, day: "2025-06-01", symbol: "ETH", amount: 0.003, usd: 4.5 },
        { kind: "BUY", isReward: true, day: "2025-06-02", symbol: "ATOM", amount: 0.5, usd: null },
      ],
      moves: [{ day: "2025-06-01", symbol: "BTC", amount: 0.001, isIn: false }],
      left: [
        { reason: "rewards in dollar coins like USDC, which can count as income too", count: 1 },
        { reason: "dollar coins like USDC, which count as dollars", count: 1 },
        { reason: "lines that couldn't be read", count: 1 },
      ],
    });
  });

  it("doesn't take pounds for dollars", () => {
    const line =
      "1,2025-03-04 09:12:00 UTC,Buy,BTC,0.004,GBP,£62000.00,£248.00,£251.72,£3.72,Bought 0.004 BTC for £251.72 GBP";
    expect(file(...top, line).trades).toEqual([
      { kind: "BUY", day: "2025-03-04", symbol: "BTC", amount: 0.004, usd: null },
    ]);
  });

  it("reads files from years ago", () => {
    expect(
      file(
        "Timestamp,Transaction Type,Asset,Quantity Transacted,USD Spot Price at Transaction,USD Subtotal,USD Total (inclusive of fees),USD Fees,Notes",
        "2020-12-30T06:57:59Z,Buy,CGLD,5,2,10,10.99,0.99,Bought 5 CGLD for $10.99 USD"
      ).trades
    ).toEqual([{ kind: "BUY", day: "2020-12-30", symbol: "CELO", amount: 5, usd: 10.99 }]);
  });
});

describe("Binance", () => {
  const top = "\uFEFFDate(UTC),Pair,Side,Price,Executed,Amount,Fee";
  it("puts the parts of an order together, and counts the fee", () => {
    const { source, trades, left } = file(
      top,
      '2024-01-05 10:00:00,BTCUSDT,BUY,"40,000","0.1BTC","4,000USDT",0.0001BTC',
      '2024-01-05 10:00:00,BTCUSDT,BUY,"40,000","0.2BTC","8,000USDT",0.0002BTC',
      "24-02-05 10:00:00,1INCHFDUSD,SELL,0.5,1001INCH,50FDUSD,0.05FDUSD",
      "2024-02-06 10:00:00,LINKUSDT,BUY,10,1LINK,10USDT,0.0001BNB",
      "2024-02-07 10:00:00,USDCUSDT,BUY,1,1USDC,1USDT,0USDT"
    );
    expect(source).toBe("Binance");
    expect(trades).toEqual([
      { kind: "BUY", day: "2024-01-05", symbol: "BTC", amount: 0.2997, usd: 12000 },
      { kind: "SELL", day: "2024-02-05", symbol: "1INCH", amount: 100, usd: 49.95 },
      { kind: "BUY", day: "2024-02-06", symbol: "LINK", amount: 1, usd: 10 },
    ]);
    expect(left).toEqual([{ reason: "dollar coins like USDC, which count as dollars", count: 1 }]);
  });

  it("makes two trades of one coin for another, and none of euros", () => {
    expect(
      file(
        top,
        "2024-01-05 10:00:00,ETHBTC,BUY,0.05,2ETH,0.1BTC,0ETH",
        "2024-01-05 11:00:00,SOLEUR,SELL,100,1SOL,100EUR,0EUR"
      ).trades
    ).toEqual([
      { kind: "SELL", day: "2024-01-05", symbol: "BTC", amount: 0.1, usd: null },
      { kind: "BUY", day: "2024-01-05", symbol: "ETH", amount: 2, usd: null },
      { kind: "SELL", day: "2024-01-05", symbol: "SOL", amount: 1, usd: null },
    ]);
  });

  it("reads older files and conversions", () => {
    expect(
      file(
        "Date(UTC),Market,Type,Price,Amount,Total,Fee,Fee Coin",
        "2019-01-05 10:00:00,BNBUSDT,SELL,10,3,30,0.03,USDT"
      ).trades
    ).toEqual([{ kind: "SELL", day: "2019-01-05", symbol: "BNB", amount: 3, usd: 29.97 }]);
    expect(
      file(
        "Date,Wallet,Pair,Type,Sell,Buy,Price,Inverse Price,Date Updated,Status",
        "2024-01-05 10:00:00,Spot,SOLUSDT,Market,100 USDT,1 SOL,1,1,2024-01-05 10:00:00,Successful",
        "2024-01-06 10:00:00,Spot,SOLUSDT,Market,100 USDT,1 SOL,1,1,2024-01-05 10:00:00,Expired"
      )
    ).toMatchObject({
      trades: [{ kind: "BUY", day: "2024-01-05", symbol: "SOL", amount: 1, usd: 100 }],
      left: [{ count: 1 }],
    });
  });

  it("takes the rewards from the list of every movement, and nothing else", () => {
    const line = (operation: string, coin: string, change: string) =>
      `1,2025-06-01 08:00:00,Spot,${operation},${coin},${change},`;
    const { trades, left } = file(
      "User_ID,UTC_Time,Account,Operation,Coin,Change,Remark",
      line("Simple Earn Flexible Interest", "BNB", "0.00012"),
      line("Staking Rewards", "SOL", "0.01"),
      line("Airdrop Assets", "NEW", "5"),
      line("Simple Earn Flexible Interest", "USDT", "0.3"),
      line("Simple Earn Flexible Subscription", "BNB", "-3"),
      line("Transaction Buy", "BTC", "0.1"),
      line("Fee", "BNB", "-0.001")
    );
    const reward = { kind: "BUY", isReward: true, day: "2025-06-01", usd: null };
    expect(trades).toEqual([
      { ...reward, symbol: "BNB", amount: 0.00012 },
      { ...reward, symbol: "SOL", amount: 0.01 },
      { ...reward, symbol: "NEW", amount: 5 },
    ]);
    expect(left.map((l) => l.count)).toEqual([1, 1, 2]);
  });

  it("sends people to the right export", () => {
    expect(() => file("User_ID,UTC_Time,Account,Operation,Coin,Change,Remark", "1")).toThrow(
      /Trade History/
    );
  });
});

describe("a table made by hand", () => {
  it("is read with commas or, as in much of Europe, semicolons", () => {
    const trade = { kind: "SELL", day: "2024-01-05", symbol: "BTC", amount: 1000.5, usd: 2500.25 };
    expect(
      file("Date,Type,Coin,Amount,Total", '2024-01-05,Sell,btc,"1,000.5","$2,500.25"').trades
    ).toEqual([trade]);
    expect(
      file("Date;Type;Coin;Amount;Total;Contract", "2024-01-05;Sold;BTC;1.000,5;2500,25;'native")
        .trades
    ).toEqual([{ ...trade, contract: "native" }]);
  });

  it("isn't mistaken for something else", () => {
    expect(() => file("Place,Weather", "Rome,Sunny")).toThrow(FileProblem);
    expect(() => readTradeFile("")).toThrow(FileProblem);
    expect(() => readTradeFile("PK\u0003\u0004")).toThrow(/CSV/);
    expect(
      file("Date,Type,Coin,Amount", "2024-02-30,Buy,BTC,1", "2024-02-01,Gift,BTC,1").left
    ).toHaveLength(2);
  });
});

describe("Kraken", () => {
  const top = "txid,refid,time,type,subtype,aclass,asset,wallet,amount,fee,balance";
  it("reads trades, rewards, deposits and withdrawals from the ledgers", () => {
    const { source, trades, moves, left } = file(
      top,
      ",D0,2025-01-02 10:00:00,deposit,,currency,ZUSD,spot,1000,0,",
      "L1,D0,2025-01-02 10:05:00,deposit,,currency,ZUSD,spot,1000.0000,0,1000",
      // Filled in two parts, and paid for in dollars with the fee on top.
      "L2,T1,2025-01-03 10:00:00.1,trade,tradespot,currency,ZUSD,spot,-100.0,0.5,899.5",
      "L3,T1,2025-01-03 10:00:00.1,trade,tradespot,currency,XXBT,spot,0.001,0,0.001",
      "L4,T2,2025-01-03 10:00:00.2,trade,tradespot,currency,ZUSD,spot,-200.0,1,698.5",
      "L5,T2,2025-01-03 10:00:00.2,trade,tradespot,currency,XXBT,spot,0.002,0,0.003",
      // One coin for another, with the fee in a third.
      "L6,T3,2025-02-03 10:00:00,spend,,currency,XBT.F,spot,-0.001,0,0.002",
      "L7,T3,2025-02-03 10:00:00,receive,,currency,SOL,spot,0.5,0.01,0.49",
      "L8,T3,2025-02-03 10:00:00,spend,,currency,KFEE,spot,0,5,0",
      "L9,S1,2025-03-01 00:00:00,staking,,currency,DOT28.S,spot,1.0,0.1,0.9",
      "M1,S2,2025-03-02 00:00:00,earn,reward,currency,XETH,earn,0.01,0.002,0.008",
      "M2,S3,2025-03-02 00:00:00,earn,allocation,currency,XETH,earn,1,0,1",
      "M3,W1,2025-03-03 00:00:00,withdrawal,,currency,XXBT,spot,-0.002,0.0001,0",
      // Failed, and taken back.
      "M4,W2,2025-03-04 00:00:00,withdrawal,,currency,XXDG,spot,-50,1,0",
      "M5,W2,2025-03-04 01:00:00,withdrawal,,currency,XXDG,spot,50,-1,51",
      "M6,D1,2025-03-05 00:00:00,deposit,,currency,SOL,spot,3,0,3.49",
      "M7,X1,2025-03-06 00:00:00,margin,,currency,ZUSD,spot,-3,0.1,0"
    );
    expect(source).toBe("Kraken");
    expect(trades).toEqual([
      { kind: "BUY", isReward: true, day: "2025-03-01", symbol: "DOT", amount: 0.9, usd: null },
      { kind: "BUY", isReward: true, day: "2025-03-02", symbol: "ETH", amount: 0.008, usd: null },
      { kind: "BUY", day: "2025-01-03", symbol: "BTC", amount: 0.003, usd: 301.5 },
      { kind: "SELL", day: "2025-02-03", symbol: "BTC", amount: 0.001, usd: null },
      { kind: "BUY", day: "2025-02-03", symbol: "SOL", amount: 0.49, usd: null },
    ]);
    expect(moves).toEqual([
      { day: "2025-03-03", symbol: "BTC", amount: 0.002, isIn: false },
      { day: "2025-03-05", symbol: "SOL", amount: 3, isIn: true },
    ]);
    expect(left).toEqual([
      { reason: "money paid in or out, or coins moved within the exchange", count: 2 },
      { reason: "trades with borrowed money, which Folioheron can't work out", count: 1 },
    ]);
  });

  it("reads the trades, whichever way a pair is written", () => {
    const { trades } = file(
      "txid,ordertxid,pair,time,type,ordertype,price,cost,fee,vol,margin,misc,ledgers",
      "A,O1,XXBTZUSD,2025-01-03 10:00:00.1,buy,limit,100000,100,0.4,0.001,0,,",
      "B,O1,XXBTZUSD,2025-01-03 10:07:00.1,buy,limit,100000,200,0.8,0.002,0,,",
      "C,O2,XTZUSD,2025-01-04 10:00:00,sell,market,1,50,0.2,50,0,,",
      "D,O3,SOL/EUR,2025-01-05 10:00:00,buy,market,150,150,1,1,0,,",
      "E,O4,ETHXBT,2025-01-06 10:00:00,sell,market,0.04,0.04,0,1,0,,",
      "F,O5,XXBTZUSD,2025-01-07 10:00:00,buy,limit,100000,100,0.4,0.001,20,,"
    );
    expect(trades).toEqual([
      { kind: "BUY", day: "2025-01-03", symbol: "BTC", amount: 0.003, usd: 301.2 },
      { kind: "SELL", day: "2025-01-04", symbol: "XTZ", amount: 50, usd: 49.8 },
      { kind: "BUY", day: "2025-01-05", symbol: "SOL", amount: 1, usd: null },
      { kind: "SELL", day: "2025-01-06", symbol: "ETH", amount: 1, usd: null },
      { kind: "BUY", day: "2025-01-06", symbol: "BTC", amount: 0.04, usd: null },
    ]);
  });
});

it("reads the Crypto.com app", () => {
  const { source, trades, moves, left } = file(
    "Timestamp (UTC),Transaction Description,Currency,Amount,To Currency,To Amount,Native Currency,Native Amount,Native Amount (in USD),Transaction Kind,Transaction Hash",
    "2025-01-01 10:00:00,Buy CRO,CRO,1000,,,USD,100,100,crypto_purchase,",
    "2025-01-02 10:00:00,EUR -> BTC,EUR,-90,BTC,0.001,EUR,90,98.5,viban_purchase,",
    "2025-01-03 10:00:00,CRO -> ETH,CRO,-500,ETH,0.02,USD,50,50,crypto_exchange,",
    "2025-01-04 10:00:00,Card Cashback,CRO,3,,,USD,0.3,0.3,referral_card_cashback,",
    "2025-01-05 10:00:00,Card Top Up,CRO,-100,,,USD,-11,-11,card_top_up,",
    "2025-01-06 10:00:00,Withdraw BTC,BTC,-0.001,,,USD,-99,-99,crypto_withdrawal,0xabc",
    "2025-01-07 10:00:00,CRO Stake,CRO,-200,,,USD,-20,-20,lockup_lock,"
  );
  expect(source).toBe("Crypto.com");
  expect(trades).toEqual([
    { kind: "BUY", day: "2025-01-01", symbol: "CRO", amount: 1000, usd: 100 },
    { kind: "BUY", day: "2025-01-02", symbol: "BTC", amount: 0.001, usd: 98.5 },
    { kind: "SELL", day: "2025-01-03", symbol: "CRO", amount: 500, usd: 50 },
    { kind: "BUY", day: "2025-01-03", symbol: "ETH", amount: 0.02, usd: 50 },
    { kind: "BUY", isReward: true, day: "2025-01-04", symbol: "CRO", amount: 3, usd: 0.3 },
    { kind: "SELL", day: "2025-01-05", symbol: "CRO", amount: 100, usd: 11 },
  ]);
  expect(moves).toEqual([{ day: "2025-01-06", symbol: "BTC", amount: 0.001, isIn: false }]);
  expect(left).toEqual([{ reason: "neither a purchase nor a sale", count: 1 }]);
});
