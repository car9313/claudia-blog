import type { MetadataRoute } from "next";

import { getAllPostsCached } from "@/lib/posts.server";
import { absoluteUrl } from "@/lib/site";

/** Routes that exist in the App Router and are indexable. */
const STATIC_ROUTES = [
  { path: "/", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/categorias", changeFrequency: "weekly" as const, priority: 0.7 },
  { path: "/sobre-mi", changeFrequency: "monthly" as const, priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // Derived from the cached data layer, never a hardcoded slug list.
  const posts = await getAllPostsCached();
  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: post.dateRaw,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticEntries, ...postEntries];
}
