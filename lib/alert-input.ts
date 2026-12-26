import type { AlertType } from "@/lib/alert-checker";
import { ApiError } from "@/lib/api";
import type { NotificationChannel } from "@/lib/notify";

const TYPES: AlertType[] = ["PRICE_ABOVE", "PRICE_BELOW", "NEW_ASSET", "VALUE_DROP"];
const CHANNELS: NotificationChannel[] = ["EMAIL", "DISCORD", "INAPP"];

export function parseType(value: unknown): AlertType {
  if (!TYPES.includes(value as AlertType)) throw new ApiError(400, "Pick an alert type");
  return value as AlertType;
}

export function parseChannel(value: unknown): NotificationChannel {
  if (!CHANNELS.includes(value as NotificationChannel)) {
    throw new ApiError(400, "Pick where the alert should go");
  }
  return value as NotificationChannel;
}

/** A plain decimal string the database can store exactly, or null when it was left empty. */
export function parseThreshold(value: unknown, type: AlertType): string | null {
  if (type === "NEW_ASSET") return null;
  const text = value === undefined || value === null ? "" : String(value).trim();
  if (text === "") {
    if (type === "VALUE_DROP") return null;
    throw new ApiError(400, "Enter a price");
  }
  if (!/^\d{1,15}(\.\d{1,18})?$/.test(text) || Number(text) <= 0) {
    throw new ApiError(400, "Enter a number above zero");
  }
  if (type === "VALUE_DROP" && Number(text) > 100) {
    throw new ApiError(400, "A drop can't be more than 100%");
  }
  return text;
}
