/** The coin in the address of a page, which gets it as the browser wrote it, with a colon as %3A. */
export function readCoinName(text: string): string | null {
  try {
    const coin = decodeURIComponent(text);
    return coin.length <= 100 ? coin : null;
  } catch {
    return null;
  }
}
