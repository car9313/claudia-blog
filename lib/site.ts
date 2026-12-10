// lib/site.ts
import type { Post } from "./posts.types";

/**
 * Fallback base URL for local development and for builds that do not set
 * `NEXT_PUBLIC_SITE_URL`. Absolute URLs must never be built from a relative
 * base, so this is a full origin instead of an empty string.
 */
export const LOCAL_SITE_URL = "http://localhost:3000";

/**
 * Normalises the configured base URL. A relative or non-http(s) value would
 * silently produce invalid canonical URLs, so it fails loudly instead.
 */
export function resolveSiteUrl(raw: string | undefined): string {
  const value = raw?.trim().replace(/\/+$/, "");

  if (!value) return LOCAL_SITE_URL;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be an absolute URL, received "${value}"`,
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must use http or https, received "${value}"`,
    );
  }

  return value;
}

/**
 * Vercel injects `VERCEL_PROJECT_PRODUCTION_URL` and `VERCEL_URL` without a
 * protocol, so they need one before they can serve as a canonical base.
 */
function hostToBaseUrl(host: string | undefined): string | undefined {
  const value = host?.trim().replace(/\/+$/, "");
  if (!value) return undefined;

  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

/**
 * Base URL for every absolute link the site emits (canonical, Open Graph, RSS,
 * sitemap). An explicit NEXT_PUBLIC_SITE_URL always wins. When it is absent the
 * Vercel production domain is used, so a deploy never emits localhost
 * canonicals; `VERCEL_URL` is last because it changes on every deployment.
 */
export function siteUrlFromEnvironment(
  env: Record<string, string | undefined> = process.env,
): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return resolveSiteUrl(explicit);

  const fromVercel =
    hostToBaseUrl(env.VERCEL_PROJECT_PRODUCTION_URL) ??
    hostToBaseUrl(env.VERCEL_URL);

  if (fromVercel) return resolveSiteUrl(fromVercel);

  return LOCAL_SITE_URL;
}

/**
 * Single source of site metadata: every page, feed and sitemap reads it from
 * here instead of repeating strings.
 */
export const site = {
  name: "DevBlog",
  title: "DevBlog - Blog de Programación",
  description:
    "Blog personal sobre desarrollo web, React, TypeScript, Next.js y más",
  /** Open Graph locale format. */
  locale: "es_AR",
  /** BCP 47 language tag, used by JSON-LD. */
  language: "es-AR",
  url: siteUrlFromEnvironment(),
} as const;

/**
 * Builds an absolute URL from a path. Already absolute URLs are returned as
 * they are, so callers can pass either a local path or a CDN URL.
 */
export function absoluteUrl(pathname: string, base: string = site.url): string {
  if (/^https?:\/\//.test(pathname)) return pathname;

  const cleanBase = base.replace(/\/+$/, "");
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;

  return `${cleanBase}${cleanPath}`;
}

/** Placeholder covers are not real images and must not be used as social art. */
function isPlaceholderImage(image: string): boolean {
  return image.startsWith("/placeholder");
}

/**
 * True when the post declares a cover of its own. A type guard so callers can
 * read `post.image` without an assertion; `CategoryCover` handles the rest.
 */
export function hasRealCover(post: Pick<Post, "image">): post is { image: string } {
  return Boolean(post.image && !isPlaceholderImage(post.image));
}

/**
 * Social image for a post: its real cover when it has one, otherwise the
 * generated Open Graph route.
 */
export function postSocialImage(
  post: Pick<Post, "slug" | "image">,
  base?: string,
): string {
  if (post.image && !isPlaceholderImage(post.image)) {
    return absoluteUrl(post.image, base);
  }

  return absoluteUrl(`/blog/${post.slug}/opengraph-image`, base);
}

/**
 * Cover for cards and the post hero, as a same-origin path so `next/image` can
 * serve it without a remotePatterns entry. When the frontmatter has no real
 * cover, this is the post's own generated Open Graph image — a real, per-post
 * visual instead of a shared placeholder asset.
 */
export function postCoverImage(
  post: Pick<Post, "slug" | "image">,
): string {
  if (hasRealCover(post)) {
    return post.image;
  }

  return `/blog/${post.slug}/opengraph-image`;
}

/**
 * schema.org BlogPosting for a post, as a plain object so it can be serialised
 * and tested.
 */
export function buildBlogPostingJsonLd(post: Post, base?: string) {
  const url = absoluteUrl(`/blog/${post.slug}`, base);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting" as const,
    headline: post.title,
    description: post.excerpt,
    datePublished: post.dateRaw,
    dateModified: post.dateRaw,
    inLanguage: site.language,
    articleSection: post.category,
    keywords: post.tags.join(", "),
    author: { "@type": "Person" as const, name: post.author },
    publisher: { "@type": "Organization" as const, name: site.name },
    image: postSocialImage(post, base),
    url,
    mainEntityOfPage: { "@type": "WebPage" as const, "@id": url },
  };
}

/**
 * Serialises JSON-LD for an inline `<script>`. Escaping `<` keeps a title that
 * contains markup from closing the script tag, and the result is still valid
 * JSON.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** Escapes the five XML entities, ampersand first. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
