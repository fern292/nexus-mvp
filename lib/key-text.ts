/**
 * What a pasted text looks like. The browser uses this too, to stop a secret before it is sent.
 */

/** The public key of a whole Bitcoin wallet. Every one of its addresses follows from it. */
export const looksLikeWalletKey = (text: string) =>
  /^(tr\()?[xyz]pub[1-9A-HJ-NP-Za-km-z]{100,}\)?$/.test(text.trim());

/** Something that can spend coins: a private key, or the words a wallet is restored with. */
export function looksSecret(text: string): boolean {
  const value = text.trim();
  return (
    /^[a-z]prv[1-9A-HJ-NP-Za-km-z]{50,}$/i.test(value) ||
    /^([5KL][1-9A-HJ-NP-Za-km-z]{50,51}|(0x)?[\da-f]{64}|[1-9A-HJ-NP-Za-km-z]{86,88})$/i.test(
      value
    ) ||
    /^([a-z]{3,8}[\s,]+){11,23}[a-z]{3,8}$/i.test(value)
  );
}

export const SECRET_MESSAGE =
  "That looks like a secret that can spend your coins. Never paste it anywhere. Folioheron only needs a public address.";
