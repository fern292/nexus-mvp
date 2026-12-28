import { expect, it } from "vitest";
import { describeError } from "@/lib/describe-error";

it("says what went wrong without who it was about, or a service's key", () => {
  const address = "0x1111111111111111111111111111111111111111";
  const rpc = new Error(
    `HTTP request failed for ${address}.\n\nURL: https://eth-mainnet.g.alchemy.com/v2/secret-key`
  );
  expect(describeError(rpc)).toBe("Error: HTTP request failed for <0x>.");
  expect(describeError(new Error("GET https://user:pass@rpc.test/v2/secret-key failed"))).toBe(
    "Error: GET <rpc.test> failed"
  );
  expect(describeError(`${address} wrote to me@example.com`)).toBe("<0x> wrote to <email>");
});

it("only takes the last line of a database error, because the rest quotes the question", () => {
  const err = Object.assign(new Error("Invalid `create()`:\n  label: 'My savings'\n\nIt broke"), {
    name: "PrismaClientKnownRequestError",
    code: "P2002",
  });
  expect(describeError(err)).toBe("PrismaClientKnownRequestError P2002: It broke");
});

it("keeps the reason of a failed connection", () => {
  const cause = Object.assign(new Error("no"), { code: "ECONNREFUSED" });
  expect(describeError(new TypeError("fetch failed", { cause }))).toBe(
    "TypeError ECONNREFUSED: fetch failed"
  );
});
