import {
  type AlertType,
  hasNoLevel,
  FEE_NETWORKS,
  isAboutFee,
  isAboutToken,
  isMilestone,
  isPercent,
  isRise,
  TYPES,
} from "@/lib/alert-text";
import { ApiError } from "@/lib/api";
import { CURRENCIES, DOLLARS } from "@/lib/currency";

/** Coins can go up more than they can go down. */
const MAX_RISE = 1000;
/** How many alerts an account can have. */
export const MAX_ALERTS = 50;

export function parseType(value: unknown): AlertType {
  if (!TYPES.some((t) => t.value === value)) throw new ApiError(400, "Pick an alert type");
  return value as AlertType;
}

/** What an alert's prices or round numbers are in. Null for dollars, and for one without any. */
export function parseCurrency(value: unknown, type: AlertType): string | null {
  if (value === undefined || value === null) return null;
  if (!isAboutToken(type) && !isAboutFee(type) && !isMilestone(type)) return null;
  const code = CURRENCIES.find((c) => c === value);
  if (!code) throw new ApiError(400, "Folioheron doesn't know that currency");
  return code === DOLLARS.code ? null : code;
}

/** The network a fee alert is about, by the coin its fee is paid in. */
export function parseFeeNetwork(value: unknown) {
  const network = FEE_NETWORKS.find((n) => n.contract === value);
  if (!network) throw new ApiError(400, "Pick a network");
  return network;
}

/** A plain decimal string the database can store exactly, or null when it was left empty. */
export function parseThreshold(value: unknown, type: AlertType): string | null {
  if (hasNoLevel(type)) return null;
  const text = value === undefined || value === null ? "" : String(value).trim();
  if (text === "") {
    if (isPercent(type)) return null;
    throw new ApiError(400, isAboutFee(type) ? "Enter an amount" : "Enter a price");
  }
  if (!/^\d{1,15}(\.\d{1,18})?$/.test(text) || Number(text) <= 0) {
    throw new ApiError(400, "Enter a number above zero");
  }
  if (isRise(type) && Number(text) > MAX_RISE) {
    throw new ApiError(400, "Enter a rise of up to 1000%");
  }
  if (isPercent(type) && !isRise(type) && Number(text) > 100) {
    throw new ApiError(400, "A drop can't be more than 100%");
  }
  return text;
}
