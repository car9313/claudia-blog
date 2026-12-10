import type { MetadataRoute } from "next";

import { absoluteUrl, site } from "@/lib/site";

/**
 * There is no `/api` and nothing private to hide, so crawling is fully open and
 * the only job here is pointing crawlers at the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}
