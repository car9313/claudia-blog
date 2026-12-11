import { getAllPostsCached } from "@/lib/posts.server";
import type { Post } from "@/lib/posts.types";
import { absoluteUrl, escapeXml, site } from "@/lib/site";

const FEED_PATH = "/rss.xml";

function itemXml(post: Post): string {
  const url = absoluteUrl(`/blog/${post.slug}`);

  return [
    "<item>",
    `<title>${escapeXml(post.title)}</title>`,
    `<link>${escapeXml(url)}</link>`,
    `<guid isPermaLink="true">${escapeXml(url)}</guid>`,
    `<pubDate>${new Date(post.dateRaw).toUTCString()}</pubDate>`,
    `<description>${escapeXml(post.excerpt)}</description>`,
    `<category>${escapeXml(post.category)}</category>`,
    ...post.tags.map((tag) => `<category>${escapeXml(tag)}</category>`),
    "</item>",
  ].join("");
}

/**
 * RSS 2.0 feed of the published posts, newest first. Built from the same cached
 * data layer as the pages so it can never drift from the blog.
 */
export async function GET(): Promise<Response> {
  const posts = await getAllPostsCached();
  const newest = posts[0];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${escapeXml(site.title)}</title>`,
    `<link>${escapeXml(absoluteUrl("/"))}</link>`,
    `<description>${escapeXml(site.description)}</description>`,
    `<language>${site.language.toLowerCase()}</language>`,
    `<atom:link href="${escapeXml(absoluteUrl(FEED_PATH))}" rel="self" type="application/rss+xml" />`,
    ...(newest
      ? [`<lastBuildDate>${new Date(newest.dateRaw).toUTCString()}</lastBuildDate>`]
      : []),
    ...posts.map(itemXml),
    "</channel>",
    "</rss>",
  ].join("");

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
