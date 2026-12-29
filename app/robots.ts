import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/config";

export const dynamic = "force-dynamic";

/** What search engines may read. Pages with someone's own things ask not to be listed instead. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // What the pages open to all are made of.
      allow: ["/", "/api/market", "/api/famous", "/api/logos"],
      disallow: "/api/",
    },
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
