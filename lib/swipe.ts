/** Wide enough for the word "Delete" and a thumb. */
export const REVEAL_PX = 88;
/** How far a finger moves before it counts as a swipe and not as a tap. */
export const SLOP_PX = 8;

/** Where a row comes to rest after a swipe. `offset` is how far left it was, `width` its size. */
export function settle(offset: number, width: number): "closed" | "open" | "delete" {
  if (offset > width / 2) return "delete";
  return offset > REVEAL_PX / 2 ? "open" : "closed";
}
