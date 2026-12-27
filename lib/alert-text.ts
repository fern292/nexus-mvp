import { formatUsd } from "@/lib/format";

export type AlertType = "PRICE_ABOVE" | "PRICE_BELOW" | "NEW_ASSET" | "VALUE_DROP";
export type Channel = "INAPP" | "EMAIL" | "DISCORD";

export interface Alert {
  id: string;
  type: AlertType;
  threshold: string | null;
  channel: Channel;
  isActive: boolean;
  armed: boolean;
  triggeredAt: string | null;
  /** The token it watches. None for a new token arriving. */
  contract: string | null;
  name: string | null;
  symbol: string | null;
  priceUsd: number | null;
}

export const TYPES: Array<{ value: AlertType; label: string; description: string }> = [
  { value: "PRICE_ABOVE", label: "Price goes above", description: "When a token reaches a price" },
  { value: "PRICE_BELOW", label: "Price goes below", description: "When a token falls to a price" },
  { value: "VALUE_DROP", label: "24-hour drop", description: "When a token falls by a percentage" },
  { value: "NEW_ASSET", label: "New token", description: "When one arrives in a synced wallet" },
];

export const CHANNELS: Record<Channel, string> = {
  INAPP: "In the app",
  EMAIL: "Email",
  DISCORD: "Discord",
};

/** What an alert watches for, in words. */
export function describe(alert: Pick<Alert, "type" | "threshold" | "name" | "symbol">): string {
  const name = alert.name || alert.symbol || "This token";
  switch (alert.type) {
    case "PRICE_ABOVE":
      return `${name} goes above ${formatUsd(Number(alert.threshold))}`;
    case "PRICE_BELOW":
      return `${name} goes below ${formatUsd(Number(alert.threshold))}`;
    case "VALUE_DROP":
      return `${name} drops ${Number(alert.threshold ?? 10)}% in 24 hours`;
    case "NEW_ASSET":
      return "A new token arrives in a synced wallet";
  }
}
