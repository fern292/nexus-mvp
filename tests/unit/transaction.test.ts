import { describe, expect, it } from "vitest";
import { es } from "@/lib/es";
import { fr } from "@/lib/fr";
import { MOVE_STEPS, USUAL_NETWORKS } from "@/lib/move-off-exchange";
import { BITCOIN, NETWORKS, SOLANA } from "@/lib/networks";
import { pt } from "@/lib/pt";
import { ALWAYS, COUNTRIES, HAPPENED } from "@/lib/scammed";
import {
  EXAMPLE_LINK,
  explorerOf,
  readTransactionLink,
  storyOf,
  type TransactionAnswer,
} from "@/lib/transaction";
import { type Answers, QUESTIONS, siteOf, suggest } from "@/lib/which-wallet";
import { CASES, CHANCES, RECOVERY_PAGES } from "@/lib/wrong-address";

const HEX = "ab".repeat(32);
const SIGNATURE = "5".repeat(88);
const stateOf = (text: string) => readTransactionLink(text)?.state;

describe("a link to a transaction", () => {
  it("is read on every network", () => {
    const read = (text: string) => {
      const reading = readTransactionLink(text);
      return reading?.state === "read" ? reading.link : reading;
    };
    expect(read(`https://etherscan.io/tx/0x${HEX}`)).toEqual({ network: 1, hash: `0x${HEX}` });
    expect(read(` www.basescan.org/tx/0x${HEX.toUpperCase()}#eventlog `)).toEqual({
      network: 8453,
      hash: `0x${HEX}`,
    });
    expect(read(EXAMPLE_LINK)).toMatchObject({ network: BITCOIN.id });
    expect(read(`https://solscan.io/tx/${SIGNATURE}`)).toEqual({
      network: SOLANA.id,
      hash: SIGNATURE,
    });
    expect(read(`https://blockchair.com/bitcoin/transaction/${HEX}?from=x`)).toEqual({
      network: BITCOIN.id,
      hash: HEX,
    });
    for (const { id } of [...NETWORKS, BITCOIN, SOLANA]) {
      const hash = id === SOLANA.id ? SIGNATURE : id === BITCOIN.id ? HEX : `0x${HEX}`;
      expect(read(`https://${explorerOf(id)}/tx/${hash}`)).toEqual({ network: id, hash });
    }
  });

  it("is never taken for one when it could be a secret or something else", () => {
    expect(readTransactionLink("  ")).toBeNull();
    for (const key of [HEX, `0x${HEX}`, SIGNATURE]) expect(stateOf(key)).toBe("bare");
    const words = Array(12).fill("abandon").join(" ");
    expect(stateOf(words)).toBe("secret");
    expect(stateOf("https://etherscan.io/address/0x1111111111111111111111111111111111111111")).toBe(
      "other"
    );
    expect(stateOf(`https://sepolia.etherscan.io/tx/0x${HEX}`)).toBe("test");
    expect(stateOf(`https://solscan.io/tx/${SIGNATURE}?cluster=devnet`)).toBe("test");
    for (const text of [`https://etherscan.io.evil.example/tx/0x${HEX}`, "hello", "etherscan.io"]) {
      expect(stateOf(text)).toBe("unknown");
    }
  });
});

describe("the story of a transaction", () => {
  const answer: TransactionAnswer = {
    ...{ network: 1, networkName: "Ethereum", state: "done", at: 0, sender: "me" },
    ...{ changes: [], more: 0, fee: null, permission: null, isEmptyMove: false },
    ...{ isIncomplete: false, mayHaveChange: false, names: {} },
  };
  const change = (who: string, amount: number) => ({
    ...{ who, amount, contract: "native", symbol: "ETH", usd: null },
    ...{ isKnown: true, isCollectible: false },
  });
  const permission = { spender: "app", symbol: "", isTakenBack: false, isUnlimited: true };

  it.each<[string, Partial<TransactionAnswer>]>([
    ["failed", { state: "failed", changes: [change("me", -1)] }],
    ["waiting", { state: "waiting" }],
    ["mined", { sender: null, changes: [change("miner", 50)] }],
    ["swap", { changes: [change("me", -1), change("me", 2)] }],
    ["sent", { changes: [change("me", -1), change("you", 1)] }],
    ["received", { changes: [change("me", 1)] }],
    ["others", { changes: [change("a", -1), change("b", 1)] }],
    ["permission", { permission }],
    ["empty", { isEmptyMove: true }],
    ["nothing", {}],
  ])("can be: %s", (story, more) => expect(storyOf({ ...answer, ...more })).toBe(story));
});

describe("which wallet", () => {
  it("has a suggestion for every set of answers, with official addresses", () => {
    let sets: Answers[] = [{}];
    for (const { id, options } of QUESTIONS) {
      sets = sets.flatMap((a) => options.map((o) => ({ ...a, [id]: o.id })));
    }
    expect(sets).toHaveLength(3 * 3 * 4 * 2);
    for (const answers of sets) {
      const { kind, devices, apps } = suggest(answers)!;
      expect(devices.length + apps.length === 0).toBe(kind === "exchange");
      for (const name of [...devices, ...apps]) expect(siteOf(name)?.sites[0], name).toBeTruthy();
    }
  });

  it("depends on how much it is, what for, and whether words are fine", () => {
    const kind = (amount: string, use: string, words = "yes") =>
      suggest({ amount, use, coins: "many", words })?.kind;
    expect(kind("little", "send")).toBe("app");
    expect(kind("some", "keep")).toBe("device");
    expect(kind("lot", "apps")).toBe("both");
    expect(kind("little", "keep", "no")).toBe("exchange");
    expect(kind("lot", "keep", "no")).toBe("wordless");
    expect(suggest({ amount: "lot", use: "keep", coins: "many" })).toBeNull();
  });
});

it("has the texts of these lists in every language", () => {
  const labels = (list: Array<{ link?: { label: string } }>) =>
    list.flatMap((x) => (x.link ? [x.link.label] : []));
  const texts = [
    ...QUESTIONS.flatMap((q) => [q.text, ...q.options.map((o) => o.text)]),
    ...MOVE_STEPS.flatMap((s) => [s.text, s.how]),
    ...USUAL_NETWORKS.map((n) => n.text),
    ...CASES.flatMap((c) => [c.text, c.answer, ...c.steps]),
    ...Object.values(CHANCES),
    ...HAPPENED.flatMap((h) => [h.text, ...h.steps]),
    ...ALWAYS,
    ...COUNTRIES.flatMap((c) => [c.name, ...c.places.map((p) => p.about)]),
    ...labels(MOVE_STEPS),
    ...labels(CASES),
    ...labels(HAPPENED),
  ];
  for (const words of [es, pt, fr]) expect(texts.filter((text) => !(text in words))).toEqual([]);
});

it("only links to safe pages of others", () => {
  const places = COUNTRIES.flatMap((c) => c.places);
  for (const { url } of [...places, ...RECOVERY_PAGES]) expect(url).toMatch(/^https:\/\//);
  for (const { phone } of places) if (phone) expect(phone).toMatch(/^\+?[\d -]+$/);
});
