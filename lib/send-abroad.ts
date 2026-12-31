export const SEND_ABROAD = "/market/send-abroad";

/** What sending $200 abroad costs on average, in percent, says the World Bank. */
export const USUAL_COST = 6.36;
export const USUAL_COST_URL = "https://remittanceprices.worldbank.org/";

export const isCost = (percent: number) => percent >= 0 && percent < 100;

export interface AbroadAnswer {
  /** What arrives, in their currency. */
  regular: number;
  crypto: number;
  /** What each of them keeps of it, in percent. Below 0 when more would arrive than was sent. */
  regularCost: number;
  cryptoCost: number;
  better: "regular" | "crypto" | "same" | "wrong";
}

/** Closer than this, in percent, other things matter more. */
const SAME = 0.5;
/** The rates here are a few hours old at most, so what arrives can't be much more than this. */
const TOO_MUCH = -3;

/**
 * Compares two ways to send money. `perUnit` is what one unit of the money sent is in theirs, at
 * the real rate, and `arrives` what the regular service promises, or null to go by the average.
 */
export function compareAbroad(
  amount: number,
  perUnit: number,
  arrives: number | null,
  buying: number,
  selling: number
): AbroadAnswer {
  const full = amount * perUnit;
  const regular = arrives ?? full * (1 - USUAL_COST / 100);
  const crypto = full * (1 - buying / 100) * (1 - selling / 100);
  const regularCost = (1 - regular / full) * 100;
  const cryptoCost = (1 - crypto / full) * 100;
  const gap = regularCost - cryptoCost;
  const better =
    regularCost < TOO_MUCH
      ? "wrong"
      : Math.abs(gap) < SAME
        ? "same"
        : gap > 0
          ? "crypto"
          : "regular";
  return { regular, crypto, regularCost, cryptoCost, better };
}
