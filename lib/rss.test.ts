// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

// `next/cache` needs the Next.js runtime; the data layer is tested without it.
vi.mock("next/cache", () => ({
  unstable_cache: <T,>(fn: T): T => fn,
  revalidateTag: () => {},
}));

import { GET } from "../app/rss.xml/route";
import { getAllPostsCached } from "./posts.server";
import { site } from "./site";

function parseXml(xml: string): Document {
  return new DOMParser().parseFromString(xml, "application/xml");
}

async function feed(): Promise<{
  response: Response;
  xml: string;
  document: Document;
}> {
  const response = await GET();
  const xml = await response.text();
  return { response, xml, document: parseXml(xml) };
}

describe("RSS feed", () => {
  it("serves RSS 2.0 with an explicit XML content type", async () => {
    const { response, document } = await feed();

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe(
      "application/rss+xml; charset=utf-8",
    );
    expect(document.documentElement.tagName).toBe("rss");
    expect(document.documentElement.getAttribute("version")).toBe("2.0");
  });

  it("is well-formed XML with no parser error", async () => {
    const { xml, document } = await feed();

    expect(document.getElementsByTagName("parsererror")).toHaveLength(0);
    expect(xml.trimStart().startsWith("<?xml")).toBe(true);
  });

  it("has one item per published post, and no more", async () => {
    const posts = await getAllPostsCached();
    const { document } = await feed();

    expect(posts.length).toBeGreaterThan(0);
    expect(document.getElementsByTagName("item")).toHaveLength(posts.length);
  });

  it("links every item absolutely, newest first", async () => {
    const posts = await getAllPostsCached();
    const { document } = await feed();
    const items = Array.from(document.getElementsByTagName("item"));

    items.forEach((item, index) => {
      const link = item.getElementsByTagName("link")[0].textContent;

      expect(link).toBe(`${site.url}/blog/${posts[index].slug}`);
      expect(() => new URL(link as string)).not.toThrow();
    });
  });

  it("describes each item from the post frontmatter", async () => {
    const posts = await getAllPostsCached();
    const { document } = await feed();
    const [first] = Array.from(document.getElementsByTagName("item"));

    expect(first.getElementsByTagName("title")[0].textContent).toBe(
      posts[0].title,
    );
    expect(first.getElementsByTagName("description")[0].textContent).toBe(
      posts[0].excerpt,
    );
    expect(first.getElementsByTagName("pubDate")[0].textContent).toBe(
      new Date(posts[0].dateRaw).toUTCString(),
    );
  });

  it("advertises the channel itself", async () => {
    const { document } = await feed();
    const channel = document.getElementsByTagName("channel")[0];

    expect(channel.getElementsByTagName("title")[0].textContent).toBe(
      site.title,
    );
    expect(channel.getElementsByTagName("link")[0].textContent).toBe(
      `${site.url}/`,
    );
    expect(channel.getElementsByTagName("language")[0].textContent).toBe(
      "es-ar",
    );
  });
});
