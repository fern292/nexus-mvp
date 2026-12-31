import { describe, expect, it } from "vitest";
import { FileProblem, openTradeFile, parseTable, readTradeFile } from "@/lib/trade-files";
import writeExcelFile from "write-excel-file/node";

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

  it("tells people to unpack a zip file", async () => {
    await expect(openTradeFile(new Blob(["PK\u0003\u0004"]))).rejects.toThrow(/Unpack it/);
  });

  it("isn't mistaken for something else", () => {
    expect(() => file("Place,Weather", "Rome,Sunny")).toThrow(FileProblem);
    expect(() => readTradeFile("")).toThrow(FileProblem);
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
    { kind: "SELL", spentAs: "paid", day: "2025-01-05", symbol: "CRO", amount: 100, usd: 11 },
  ]);
  expect(moves).toEqual([{ day: "2025-01-06", symbol: "BTC", amount: 0.001, isIn: false }]);
  expect(left).toEqual([{ reason: "neither a purchase nor a sale", count: 1 }]);
});

describe("Gemini", () => {
  const heads =
    "Date,Time (UTC),Type,Symbol,Specification,Liquidity Indicator,Trading Fee Rate (bps),Trade ID,Order ID,USD Amount USD,Fee (USD) USD,USD Balance USD,BTC Amount BTC,Fee (BTC) BTC,ETH Amount ETH,Fee (ETH) ETH,GUSD Amount GUSD,Fee (GUSD) GUSD".split(
      ","
    );
  const lines = [
    ["2025-03-04", "", "Buy", "BTCUSD", "Limit", "Taker", 40, 1, 77, -600, -2.4, 1, 0.01],
    ["2025-03-04", "", "Buy", "BTCUSD", "Limit", "Taker", 40, 2, 77, -300, -1.2, 1, 0.005],
    [
      "2025-04-01",
      "",
      "Sell",
      "ETHBTC",
      "Market",
      "Taker",
      40,
      3,
      78,
      "",
      "",
      "",
      0.05,
      -0.001,
      -1,
    ],
    ["2025-04-02", "", "Buy", "GUSDUSD", "", "", "", 4, 79, -5, "", "", "", "", "", "", 5],
    ["2025-05-01", "", "Credit", "ETH", "Deposit (ETH)", "", "", "", "", "", "", "", "", "", 2],
    ["2025-05-02", "", "Debit", "BTC", "Withdrawal (BTC)", "", "", "", "", "", "", "", -0.004],
    ["2025-05-03", "", "Credit", "USD", "Deposit (ACH)", "", "", "", "", 100],
    [
      "2025-05-04",
      "",
      "Credit",
      "ETH",
      "Interest Credit",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      0.01,
    ],
    ["2025-05-05", "", "Buy", "BTCGUSDPERP", "", "", "", 9, 80],
    ["", "", "", "", "", "", "", "", "", 1000],
  ];
  const expected = {
    source: "Gemini",
    isExchange: true,
    trades: [
      { kind: "BUY", isReward: true, day: "2025-05-04", symbol: "ETH", amount: 0.01, usd: null },
      { kind: "BUY", day: "2025-03-04", symbol: "BTC", amount: 0.015, usd: 903.6 },
      { kind: "SELL", day: "2025-04-01", symbol: "ETH", amount: 1, usd: null },
      { kind: "BUY", day: "2025-04-01", symbol: "BTC", amount: 0.049, usd: null },
    ],
    moves: [
      { day: "2025-05-01", symbol: "ETH", amount: 2, isIn: true },
      { day: "2025-05-02", symbol: "BTC", amount: 0.004, isIn: false },
    ],
    left: [
      { reason: "money paid in or out, or coins moved within the exchange", count: 1 },
      { reason: "trades with borrowed money, which Folioheron can't work out", count: 1 },
      { reason: "dollar coins like USDC, which count as dollars", count: 1 },
    ],
  };

  it("reads the Excel file as it was downloaded", async () => {
    const cells = [heads, ...lines].map((line, at) =>
      line.map((value, column) =>
        value === ""
          ? null
          : at > 0 && column === 0
            ? { value: new Date(`${value}T00:00:00Z`), type: Date, format: "yyyy-mm-dd" }
            : { value }
      )
    );
    const excel = await writeExcelFile(cells).toBuffer();
    expect(await openTradeFile(new Blob([new Uint8Array(excel)]))).toEqual(expected);
  });

  it("reads one saved as CSV, unless its dates can mean two days", () => {
    const names = heads.slice(9).map((head) => /\S+$/.exec(head)![0]);
    // The way a spreadsheet shows the numbers: "($600.00)" and "(1 ETH)".
    const shown = lines.map((line) =>
      line.map((value, column) => {
        if (column < 9 || typeof value !== "number") return value;
        const text =
          names[column - 9] === "USD"
            ? `$${Math.abs(value)}`
            : `${Math.abs(value)} ${names[column - 9]}`;
        return value < 0 ? `(${text})` : text;
      })
    );
    expect(file(heads.join(","), ...shown.map((line) => line.join(",")))).toEqual(expected);
    expect(() => file(heads.join(","), "3/4/2025,,Buy,BTCUSD")).toThrow(/two ways/);
  });
});

describe("OKX", () => {
  it("puts the lines of an order together, in the day it was in UTC", () => {
    expect(
      file(
        "Exchange:OKX,UID:123,Name:Someone Private,Time Zone:UTC+8",
        "id,Order id,Time,Trade Type,Symbol,Action,Amount,Trading Unit,Filled Price,Filled Price Unit,PnL,Fee,Fee Unit,Position Change,Position Balance,Position Unit,Balance Change,Balance,Balance Unit",
        "1,A,2025-03-05 07:00:00,Spot,BTC-USDT,Buy,0.01,BTC,60000,USDT,0,-0.00001,BTC,0,0,,0.00999,1,BTC",
        "2,A,2025-03-05 07:00:00,Spot,BTC-USDT,Sell,600,USDT,60000,USDT,0,0,USDT,0,0,,-600,1,USDT",
        "3,B,2025-03-06 09:00:00,Spot,SOL-ETH,Sell,10,SOL,0.05,ETH,0,0,SOL,0,0,,-10,1,SOL",
        "4,B,2025-03-06 09:00:00,Spot,SOL-ETH,Buy,0.5,ETH,0.05,ETH,0,-0.0005,ETH,0,0,,0.4995,1,ETH",
        "5,C,2025-03-07 09:00:00,Perpetual,BTC-USDT-SWAP,Open long,1,cont,60000,USDT,0,-1,USDT,0,0,,-1,1,USDT",
        "6,,2025-03-07 09:00:00,Transfer,,Transfer in,600,USDT,0,,0,0,,0,0,,600,1,USDT",
        "7,D,2025-03-08 09:00:00,Spot,BTC-USDT,Buy,0.01,BTC,60000,USDT,0,0,BTC,0,0,,0.01,1,BTC"
      )
    ).toEqual({
      source: "OKX",
      isExchange: true,
      trades: [
        { kind: "BUY", day: "2025-03-04", symbol: "BTC", amount: 0.00999, usd: 600 },
        { kind: "SELL", day: "2025-03-06", symbol: "SOL", amount: 10, usd: null },
        { kind: "BUY", day: "2025-03-06", symbol: "ETH", amount: 0.4995, usd: null },
      ],
      moves: [],
      left: [
        { reason: "trades with borrowed money, which Folioheron can't work out", count: 1 },
        { reason: "money paid in or out, or coins moved within the exchange", count: 1 },
        { reason: "lines that couldn't be read", count: 1 },
      ],
    });
  });

  it("reads files from years ago, and the funding account", () => {
    expect(
      file(
        "\uFEFFTrade ID,\uFEFFTrade Time,\uFEFFPairs,\uFEFFAmount,\uFEFFPrice,\uFEFFTotal,\uFEFFFee,\uFEFFunit",
        "1,2021-02-03 10:00:00,ETH_USDT,-1,600,600 USDT,-0.6 USDT,ETH",
        "2,2021-02-04 10:00:00,ETH_USDT,2,600,1200 USDT,-0.002 ETH,ETH"
      ).trades
    ).toEqual([
      { kind: "SELL", day: "2021-02-03", symbol: "ETH", amount: 1, usd: 599.4 },
      { kind: "BUY", day: "2021-02-04", symbol: "ETH", amount: 1.998, usd: 1200 },
    ]);
    const funding = file(
      "id,Time,Type,Amount,Before Balance,After Balance,Fee,Symbol",
      "1,2025-01-01 10:00:00,Deposit,0.5,0,0.5,0,BTC",
      "2,2025-01-02 10:00:00,Withdrawal,-0.2,0.5,0.3,0,BTC",
      "3,2025-01-03 10:00:00,Staking Yield,0.01,0,0.01,0,ETH",
      "4,2025-01-04 10:00:00,To unified trading account,-0.3,0.3,0,0,BTC",
      "5,2025-01-04 10:00:00,Stake,-0.3,0.3,0,0,ETH"
    );
    expect(funding.moves).toEqual([
      { day: "2025-01-01", symbol: "BTC", amount: 0.5, isIn: true },
      { day: "2025-01-02", symbol: "BTC", amount: 0.2, isIn: false },
    ]);
    expect(funding.trades).toEqual([
      { kind: "BUY", isReward: true, day: "2025-01-03", symbol: "ETH", amount: 0.01, usd: null },
    ]);
    expect(funding.left).toHaveLength(1);
  });
});

describe("Bybit", () => {
  const about = "UID: 123,Company Name: ,Country: ";
  const trades = [
    { kind: "BUY", day: "2025-03-04", symbol: "BTC", amount: 0.01998, usd: 1200 },
    { kind: "SELL", day: "2025-03-05", symbol: "ETH", amount: 1, usd: 1998 },
  ];

  it("reads the same trades from the trading account and from the spot trades", () => {
    const account = file(
      about,
      "Uid,Currency,Contract,Type,Direction,Quantity,Position,Filled Price,Funding,Fee Paid,Cash Flow,Change,Wallet Balance,Action,Time(UTC)",
      "1,BTC,BTCUSDT,TRADE,BUY,0.01,0,60000,0,-0.00001,0.01,0.00999,1,--,2025-03-04 10:00:00",
      "1,USDT,BTCUSDT,TRADE,BUY,-600,0,60000,0,0,-600,-600,1,--,2025-03-04 10:00:00",
      "1,BTC,BTCUSDT,TRADE,BUY,0.01,0,60000,0,-0.00001,0.01,0.00999,1,--,2025-03-04 10:00:00",
      "1,USDT,BTCUSDT,TRADE,BUY,-600,0,60000,0,0,-600,-600,1,--,2025-03-04 10:00:00",
      "1,ETH,ETHUSDT,TRADE,SELL,-1,0,2000,0,0,-1,-1,1,--,2025-03-05 10:00:00",
      "1,USDT,ETHUSDT,TRADE,SELL,2000,0,2000,0,-2,2000,1998,1,--,2025-03-05 10:00:00",
      "1,DOGE,,--,--,-5,0,0,0,0,-5,-5,1,--,2025-03-06 10:00:00",
      "1,MNT,,--,--,1,0,0,0,0,1,1,1,--,2025-03-06 10:00:00",
      "1,USDT,BTCUSDT,TRADE,BUY,0.01,0.01,60000,0,-0.3,0,-0.3,1,OPEN,2025-03-07 10:00:00",
      "1,USDT,BTCUSDT,SETTLEMENT,BUY,0.01,0.01,60000,0.1,0,0,0.1,1,SETTLEMENT,2025-03-07 16:00:00",
      "1,USDT,,TRANSFER_IN,--,600,0,0,0,0,600,600,1,--,2025-03-04 09:00:00"
    );
    expect(account.trades).toEqual([
      ...trades,
      { kind: "SELL", day: "2025-03-06", symbol: "DOGE", amount: 5, usd: null },
      { kind: "BUY", day: "2025-03-06", symbol: "MNT", amount: 1, usd: null },
    ]);
    expect(account.left.map((l) => l.count)).toEqual([2, 1]);

    const spot = file(
      about,
      "Uid,Spot Pairs,Order Type,Direction,Filled Value,Filled Price,Filled Quantity,Fees,Transaction ID,Order No.,Timestamp (UTC+0)",
      "1,BTCUSDT,LIMIT,BUY,600,60000,0.01,0.00001,a,x,2025-03-04 10:00:00",
      "1,BTCUSDT,LIMIT,BUY,600,60000,0.01,0.00001,b,x,2025-03-04 10:00:00",
      "1,ETHUSDT,MARKET,SELL,2000,2000,1,2,c,y,2025-03-05 10:00:00"
    );
    expect(spot.trades).toEqual(trades);
  });

  it("reads the funding account", () => {
    const funding = file(
      about,
      "Uid,Date & Time(UTC),Coin,QTY,Type,Account Balance,Description",
      "1,2025-01-01 10:00:00,BTC,0.5,Deposit,0.5,Deposit",
      "1,2025-01-02 10:00:00,BTC,-0.2,Withdraw,0.3,Withdraw",
      "1,2025-01-03 10:00:00,MNT,3,Airdrop,3,Airdrop",
      "1,2025-01-04 10:00:00,ETH,0.1,Fiat,0.1,ByBit EU One-Click Buy: Buy Crypto with Card",
      "1,2025-01-05 10:00:00,EUR,100,Fiat,100,Deposit",
      "1,2025-01-06 10:00:00,USDT,-600,Transfer out,0,Transfer to Unified Trading Account"
    );
    expect(funding.moves).toHaveLength(2);
    expect(funding.trades).toEqual([
      { kind: "BUY", isReward: true, day: "2025-01-03", symbol: "MNT", amount: 3, usd: null },
      { kind: "BUY", day: "2025-01-04", symbol: "ETH", amount: 0.1, usd: null },
    ]);
    expect(funding.left).toEqual([
      { reason: "money paid in or out, or coins moved within the exchange", count: 2 },
    ]);
  });
});
