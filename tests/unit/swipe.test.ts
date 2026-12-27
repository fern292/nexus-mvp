import { expect, it } from "vitest";
import { REVEAL_PX, settle } from "@/lib/swipe";

it.each([
  [0, "closed"],
  [REVEAL_PX / 2, "closed"],
  [REVEAL_PX / 2 + 1, "open"],
  [150, "open"],
  [151, "delete"],
  [300, "delete"],
])("a 300 pixel row pushed %i to the left ends up %s", (offset, rest) => {
  expect(settle(offset, 300)).toBe(rest);
});
