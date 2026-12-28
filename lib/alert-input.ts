import { type AlertType, isAboutWallets, isPercent, TYPES } from "@/lib/alert-text";
import { ApiError } from "@/lib/api";

/** Coins can go up more than they can go down. */
const MAX_RISE = 1000;

export function parseType(value: unknown): AlertType {
  if (!TYPES.some((t) => t.value === value)) throw new ApiError(400, "Pick an alert type");
  return value as AlertType;
}

/** A plain decimal string the database can store exactly, or null when it was left empty. */
export function parseThreshold(value: unknown, type: AlertType): string | null {
  if (isAboutWallets(type)) return null;
  const text = value === undefined || value === null ? "" : String(value).trim();
  if (text === "") {
    if (isPercent(type)) return null;
    throw new ApiError(400, "Enter a price");
  }
  if (!/^\d{1,15}(\.\d{1,18})?$/.test(text) || Number(text) <= 0) {
    throw new ApiError(400, "Enter a number above zero");
  }
  if (type === "TOTAL_RISE" && Number(text) > MAX_RISE) {
    throw new ApiError(400, "Enter a rise of up to 1000%");
  }
  if (isPercent(type) && type !== "TOTAL_RISE" && Number(text) > 100) {
    throw new ApiError(400, "A drop can't be more than 100%");
  }
  return text;
}
