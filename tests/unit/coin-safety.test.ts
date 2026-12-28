import { describe, expect, it } from "vitest";
import { ethereumSigns, levelOf, solanaSigns } from "@/lib/coin-safety";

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
    expect(levelOf(ethereumSigns({ ...usdt, trust_list: "0" }))).toBe("danger");
    expect(levelOf(ethereumSigns({ ...usdt, is_honeypot: "1" }))).toBe("danger");
  });

  it("reads Solana's switches", () => {
    const token = { freezable: { status: "1" }, mintable: { status: "0" }, non_transferable: "0" };
    expect(ids(solanaSigns(token))).toEqual(["can-block"]);
    expect(solanaSigns({ ...token, trusted_token: 1 })).toEqual([]);
    expect(levelOf(solanaSigns({ non_transferable: "1", trusted_token: 1 }))).toBe("danger");
  });
});
