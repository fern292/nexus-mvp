import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/config";
import { FAMOUS } from "@/lib/famous-list";
import { GUIDES } from "@/lib/guides";
import { logError } from "@/lib/log";
import { marketCoins } from "@/lib/market-data";

export const dynamic = "force-dynamic";

const PAGES = [
  "",
  "/market",
  "/market/today",
  "/market/compare",
  "/market/famous-wallets",
  "/market/big-moves",
  "/guides",
  "/help",
  "/privacy",
];

/** Every page that is open to all, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const coins = await marketCoins().catch((err) => {
    logError("[sitemap] Coins failed:", err);
    return [];
  });
  return [
    ...PAGES,
    ...GUIDES.map((id) => `/guides/${id}`),
    ...FAMOUS.map(({ id }) => `/market/famous-wallets/${id}`),
    ...coins.filter((c) => c.isTop).map(({ id }) => `/market/${encodeURIComponent(id)}`),
  ].map((path) => ({ url: `${appUrl()}${path}` }));
}
