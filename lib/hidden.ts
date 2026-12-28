/** A cookie, so that the server already covers the amounts and none can be seen for a moment. */
export const HIDDEN_COOKIE = "nexus-hidden";
export const readHidden = (value: string | undefined) => value === "1";

/** What stands in place of an amount. Always as long, as the length says something too. */
export const COVER = "••••";

/**
 * Cover what a finished text says about someone's money: dollars, and how many of a coin.
 * Percentages and days stay.
 */
export const coverAmounts = (text: string) =>
  text
    .replace(/<?\d[\d.,]*(?:[KMBT]\b)?(?= (?:[A-Z$]|[a-z]+[A-Z])[\w$.]*\b)(?! (?:AM|PM)\b)/g, COVER)
    .replace(/[-+]?\$\d[\d,]*(?:\.\d+)?[KMBT]?/g, COVER);
