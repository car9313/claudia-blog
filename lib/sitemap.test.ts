import { describe, expect, it, vi } from "vitest";

// `next/cache` needs the Next.js runtime; the data layer is tested without it.
vi.mock("next/cache", () => ({
  unstable_cache: <T,>(fn: T): T => fn,
  revalidateTag: () => {},
}));

import sitemap from "../app/sitemap";
import robots from "../app/robots";
import { getAllPostsCached } from "./posts.server";
import { site } from "./site";

describe("sitemap", () => {
  it("lists one entry per published post plus the static routes", async () => {
    const posts = await getAllPostsCached();
    const entries = await sitemap();

    expect(posts.length).toBeGreaterThan(0);
    expect(entries).toHaveLength(posts.length + 2);
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
  });

  it("contains an entry for every published post, derived from the data layer", async () => {
    const posts = await getAllPostsCached();
    const urls = (await sitemap()).map((entry) => entry.url);

    for (const post of posts) {
      expect(urls).toContain(`${site.url}/blog/${post.slug}`);
    }
  });

  it("includes the home page and the categories page", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toContain(`${site.url}/`);
    expect(urls).toContain(`${site.url}/categorias`);
  });

  it("makes every URL absolute", async () => {
    for (const entry of await sitemap()) {
      expect(() => new URL(entry.url)).not.toThrow();
      expect(entry.url.startsWith(`${site.url}/`)).toBe(true);
    }
  });

  it("uses dateRaw as lastModified for a post", async () => {
    const posts = await getAllPostsCached();
    const entries = await sitemap();
    const post = posts[0];
    const entry = entries.find(
      (candidate) => candidate.url === `${site.url}/blog/${post.slug}`,
    );

    expect(entry).toBeDefined();
    expect(new Date(entry!.lastModified as string).toISOString()).toBe(
      `${post.dateRaw}T00:00:00.000Z`,
    );
  });

  it("gives every entry a changeFrequency and a priority in [0, 1]", async () => {
    for (const entry of await sitemap()) {
      expect(entry.changeFrequency).toBeTruthy();
      expect(typeof entry.priority).toBe("number");
      expect(entry.priority).toBeGreaterThanOrEqual(0);
      expect(entry.priority).toBeLessThanOrEqual(1);
    }
  });
});

describe("robots", () => {
  it("allows crawling and points at the sitemap", () => {
    const result = robots();

    expect(result.rules).toMatchObject({ userAgent: "*", allow: "/" });
    expect(result.sitemap).toBe(`${site.url}/sitemap.xml`);
    expect(result.host).toBe(site.url);
  });

  it("disallows nothing, because there is no sensitive route", () => {
    const result = robots();

    expect(JSON.stringify(result.rules)).not.toContain("disallow");
  });
});
