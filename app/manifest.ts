import type { MetadataRoute } from "next";
import { getTr } from "@/lib/language-server";
import { looks } from "@/lib/theme";

/** Lets a phone keep Folioheron on its home screen. An iPhone only shows notifications then. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const tr = await getTr();
  return {
    id: "/",
    name: "Folioheron",
    short_name: "Folioheron",
    description: tr("What your coins are worth, and alerts when prices move."),
    lang: tr.language,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: looks.dark.grounds.ground,
    theme_color: looks.dark.grounds.rail,
    categories: ["finance"],
    icons: [
      ...[192, 512].map((size) => ({
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
      // Fills the whole square, for phones that cut icons into a shape of their own.
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    // What a long press on the icon offers.
    shortcuts: [
      { name: tr("Portfolio"), url: "/portfolio" },
      { name: tr("Market Watch"), url: "/market" },
      { name: tr("Alerts"), url: "/alerts" },
    ],
  };
}
