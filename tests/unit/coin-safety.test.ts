import { describe, expect, it } from "vitest";
import { ethereumSigns, levelOf, readSale, solanaSigns } from "@/lib/coin-safety";

const ids = (signs: Array<{ id: string }>) => signs.map((s) => s.id);
const OWNER = "0x1111111111111111111111111111111111111111";
const NOBODY = "0x0000000000000000000000000000000000000000";

describe("signs of a scam", () => {
  it("warns when a coin can't be sold, or selling costs most of it", () => {
    expect(levelOf(ethereumSigns({ is_open_source: "1", is_honeypot: "1" }))).toBe("danger");
    const signs = ethereumSigns({ is_open_source: "1", sell_tax: "0.6" });
    expect(signs).toEqual([{ id: "cannot-sell" }, { id: "sell-fee", percent: 60 }]);
    expect(ethereumSigns({ is_open_source: "1", sell_tax: "0.03", buy_tax: "" })).toEqual([]);
  });

  it("only counts what an owner can do while there is one", () => {
    const powers = { is_open_source: "1", transfer_pausable: "1", is_blacklisted: "1" };
    expect(ethereumSigns({ ...powers, owner_address: NOBODY })).toEqual([]);
    const owned = ethereumSigns({ ...powers, owner_address: OWNER });
    expect(ids(owned)).toEqual(["can-stop", "can-block"]);
    expect(levelOf(owned)).toBe("caution");
    const hidden = ethereumSigns({ ...powers, owner_address: NOBODY, hidden_owner: "1" });
    expect(ids(hidden)).toContain("can-stop");
  });

  it("doesn't hold it against well-known coins, unless they can't be sold", () => {
    const usdt = { trust_list: "1", owner_address: OWNER, owner_change_balance: "1" };
    expect(levelOf(ethereumSigns(usdt))).toBe("clear");
    // Being able to do something isn't a sign of doing it.
    expect(levelOf(ethereumSigns({ ...usdt, trust_list: "0" }))).toBe("caution");
    expect(levelOf(ethereumSigns({ ...usdt, is_honeypot: "1" }))).toBe("danger");
  });

  it("only says that a coin can't be sold when a second test couldn't sell it either", () => {
    // What the first service said about SAND, which people sell every day.
    const sand = {
      is_open_source: "1",
      is_honeypot: "1",
      honeypot_with_same_creator: "10",
      owner_change_balance: "1",
      owner_address: OWNER,
      sell_tax: "0",
    };
    expect(ids(ethereumSigns(sand, "works"))).toEqual(["can-take"]);
    expect(levelOf(ethereumSigns(sand, "works"))).toBe("caution");
    for (const sale of ["fails", "unknown"] as const) {
      expect(levelOf(ethereumSigns(sand, sale))).toBe("danger");
    }
    // A fee that takes everything counts, whatever the test says.
    expect(levelOf(ethereumSigns({ ...sand, sell_tax: "1" }, "works"))).toBe("danger");
  });

  it("reads the second test, and what people who have the coin can do", () => {
    const holders = (all: string, failed: string) => ({ holderAnalysis: { holders: all, failed } });
    const sold = {
      simulationSuccess: true,
      honeypotResult: { isHoneypot: false },
      simulationResult: { sellTax: 0 },
    };
    expect(readSale({ ...sold, ...holders("817", "0") })).toBe("works");
    expect(readSale(sold)).toBe("works");
    // LEO, which it couldn't buy itself, but everyone who has it can sell.
    const failed = { simulationSuccess: false, honeypotResult: null };
    expect(readSale({ ...failed, ...holders("120", "0") })).toBe("works");
    expect(readSale({ ...failed, ...holders("3", "0") })).toBe("unknown");
    expect(readSale({ ...failed, ...holders("100", "10") })).toBe("unknown");
    // Made to pass a test, while most people are stuck.
    expect(readSale({ ...sold, ...holders("100", "60") })).toBe("fails");
    expect(readSale({ ...sold, simulationResult: { sellTax: 90 } })).toBe("fails");
    expect(readSale({ simulationSuccess: true, honeypotResult: { isHoneypot: true } })).toBe(
      "fails"
    );
    expect(readSale({})).toBe("unknown");
  });

  it("reads Solana's switches", () => {
    const token = { freezable: { status: "1" }, mintable: { status: "0" }, non_transferable: "0" };
    expect(ids(solanaSigns(token))).toEqual(["can-block"]);
    expect(solanaSigns({ ...token, trusted_token: 1 })).toEqual([]);
    expect(levelOf(solanaSigns({ non_transferable: "1", trusted_token: 1 }))).toBe("danger");
  });
});
