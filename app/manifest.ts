import type { MetadataRoute } from "next";
import { theme } from "@/lib/theme";

/** Lets a phone keep Nexus on its home screen. An iPhone only shows notifications then. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Nexus Portfolio",
    short_name: "Nexus",
    description: "What your coins are worth, and alerts when prices move.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: theme.ground,
    theme_color: theme.rail,
    icons: [192, 512].map((size) => ({
      src: `/icons/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
