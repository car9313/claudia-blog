import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  buildBlogPostingJsonLd,
  escapeXml,
  hasRealCover,
  LOCAL_SITE_URL,
  postCoverImage,
  postSocialImage,
  resolveSiteUrl,
  serializeJsonLd,
  site,
  siteUrlFromEnvironment,
} from "./site";
import type { Post } from "./posts.types";

function makePost(overrides: Partial<Post> = {}): Post {
  return {
    id: "mi-post",
    slug: "mi-post",
    title: "Un título",
    excerpt: "Una descripción",
    content: "Cuerpo",
    category: "React",
    author: "Claudia",
    tags: ["react", "testing"],
    readTime: "5 min",
    date: "08/01/2026",
    dateRaw: "2026-01-08",
    published: true,
    ...overrides,
  };
}

describe("resolveSiteUrl", () => {
  it("falls back to the documented local URL when the env var is missing", () => {
    expect(resolveSiteUrl(undefined)).toBe(LOCAL_SITE_URL);
    expect(LOCAL_SITE_URL).toBe("http://localhost:3000");
  });

  it("falls back when the env var is blank", () => {
    expect(resolveSiteUrl("   ")).toBe(LOCAL_SITE_URL);
  });

  it("strips trailing slashes so absolute URLs never double up", () => {
    expect(resolveSiteUrl("https://blog.example.com/")).toBe(
      "https://blog.example.com",
    );
    expect(resolveSiteUrl("  https://blog.example.com///  ")).toBe(
      "https://blog.example.com",
    );
  });

  it("rejects a value that is not an absolute URL", () => {
    expect(() => resolveSiteUrl("blog.example.com")).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    );
    expect(() => resolveSiteUrl("ftp://blog.example.com")).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    );
  });
});

describe("siteUrlFromEnvironment", () => {
  it("prefers an explicit NEXT_PUBLIC_SITE_URL over anything Vercel injects", () => {
    expect(
      siteUrlFromEnvironment({
        NEXT_PUBLIC_SITE_URL: "https://blog.claudia.dev",
        VERCEL_PROJECT_PRODUCTION_URL: "claudia-blog.vercel.app",
        VERCEL_URL: "claudia-blog-abc123.vercel.app",
      }),
    ).toBe("https://blog.claudia.dev");
  });

  it("falls back to the Vercel production domain with an https scheme", () => {
    expect(
      siteUrlFromEnvironment({
        VERCEL_PROJECT_PRODUCTION_URL: "claudia-blog.vercel.app",
        VERCEL_URL: "claudia-blog-abc123.vercel.app",
      }),
    ).toBe("https://claudia-blog.vercel.app");
  });

  it("prefers the production domain over the per-deployment url", () => {
    // VERCEL_URL changes on every deploy; a canonical must not.
    expect(
      siteUrlFromEnvironment({
        VERCEL_URL: "claudia-blog-abc123.vercel.app",
      }),
    ).toBe("https://claudia-blog-abc123.vercel.app");
  });

  it("never emits a localhost canonical on Vercel", () => {
    const onVercel = siteUrlFromEnvironment({
      VERCEL_PROJECT_PRODUCTION_URL: "claudia-blog.vercel.app",
    });

    expect(onVercel).not.toContain("localhost");
  });

  it("uses localhost only when nothing is configured", () => {
    expect(siteUrlFromEnvironment({})).toBe(LOCAL_SITE_URL);
  });

  it("still rejects a malformed explicit value", () => {
    expect(() =>
      siteUrlFromEnvironment({ NEXT_PUBLIC_SITE_URL: "not a url" }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });
});

describe("site", () => {
  it("exposes the metadata the pages reuse", () => {
    expect(site.name).toBe("DevBlog");
    expect(site.title).toBe("DevBlog - Blog de Programación");
    expect(site.description).toBe(
      "Blog personal sobre desarrollo web, React, TypeScript, Next.js y más",
    );
    expect(site.locale).toBe("es_AR");
    expect(site.language).toBe("es-AR");
  });

  it("has a base URL that is absolute and without a trailing slash", () => {
    expect(() => new URL(site.url)).not.toThrow();
    expect(site.url.startsWith("http")).toBe(true);
    expect(site.url.endsWith("/")).toBe(false);
  });
});

describe("absoluteUrl", () => {
  it("builds absolute URLs from a path", () => {
    expect(absoluteUrl("/blog/mi-post")).toBe(`${site.url}/blog/mi-post`);
  });

  it("keeps the home URL with its trailing slash", () => {
    expect(absoluteUrl("/")).toBe(`${site.url}/`);
  });

  it("accepts a path without a leading slash", () => {
    expect(absoluteUrl("blog/mi-post")).toBe(`${site.url}/blog/mi-post`);
  });

  it("accepts an explicit base and never doubles slashes", () => {
    expect(absoluteUrl("/blog/x", "https://example.com/")).toBe(
      "https://example.com/blog/x",
    );
  });

  it("resolves a path that is already absolute", () => {
    expect(absoluteUrl("https://cdn.example.com/a.png")).toBe(
      "https://cdn.example.com/a.png",
    );
  });
});

describe("postSocialImage", () => {
  it("prefers a real cover image, made absolute", () => {
    expect(postSocialImage({ slug: "p", image: "/covers/p.png" })).toBe(
      `${site.url}/covers/p.png`,
    );
  });

  it("keeps an already absolute cover image untouched", () => {
    expect(
      postSocialImage({ slug: "p", image: "https://cdn.example.com/p.png" }),
    ).toBe("https://cdn.example.com/p.png");
  });

  it("treats a placeholder cover as absent and falls back to the OG route", () => {
    expect(
      postSocialImage({
        slug: "mi-post",
        image: "/placeholder.svg?height=400&width=800",
      }),
    ).toBe(`${site.url}/blog/mi-post/opengraph-image`);
  });

  it("falls back to the OG route when the post has no image", () => {
    expect(postSocialImage({ slug: "mi-post" })).toBe(
      `${site.url}/blog/mi-post/opengraph-image`,
    );
  });
});

describe("buildBlogPostingJsonLd", () => {
  it("describes the post as a BlogPosting", () => {
    const jsonLd = buildBlogPostingJsonLd(makePost());

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("BlogPosting");
    expect(jsonLd.headline).toBe("Un título");
    expect(jsonLd.description).toBe("Una descripción");
    expect(jsonLd.datePublished).toBe("2026-01-08");
    expect(jsonLd.articleSection).toBe("React");
    expect(jsonLd.keywords).toBe("react, testing");
    expect(jsonLd.inLanguage).toBe("es-AR");
  });

  it("points at the absolute post URL and its author", () => {
    const jsonLd = buildBlogPostingJsonLd(makePost());

    expect(jsonLd.url).toBe(`${site.url}/blog/mi-post`);
    expect(jsonLd.mainEntityOfPage["@id"]).toBe(jsonLd.url);
    expect(jsonLd.author).toEqual({ "@type": "Person", name: "Claudia" });
  });

  it("takes datePublished from dateRaw, not the display date", () => {
    const jsonLd = buildBlogPostingJsonLd(
      makePost({ date: "08/01/2026", dateRaw: "2026-01-08" }),
    );

    expect(jsonLd.datePublished).toBe("2026-01-08");
  });
});

describe("serializeJsonLd", () => {
  it("keeps a normal payload byte-identical to JSON.stringify", () => {
    const payload = buildBlogPostingJsonLd(makePost());

    expect(serializeJsonLd(payload)).toBe(JSON.stringify(payload));
  });

  it("escapes < so a title cannot break out of the script tag", () => {
    const payload = buildBlogPostingJsonLd(
      makePost({ title: '</script><script>alert("x")</script>' }),
    );

    const serialized = serializeJsonLd(payload);

    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c");
    // Still valid JSON that round-trips to the original value.
    expect(JSON.parse(serialized).headline).toBe(
      '</script><script>alert("x")</script>',
    );
  });
});

describe("escapeXml", () => {
  it("escapes the five XML entities", () => {
    expect(escapeXml(`a & b < c > d " e ' f`)).toBe(
      "a &amp; b &lt; c &gt; d &quot; e &apos; f",
    );
  });

  it("escapes the ampersand first", () => {
    // A naive replace order would turn `&lt;` into `&amp;lt;`.
    expect(escapeXml("&lt;")).toBe("&amp;lt;");
  });
});

describe("hasRealCover", () => {
  it("is true only when the post declares a cover of its own", () => {
    expect(hasRealCover(makePost({ image: "/images/posts/a.jpg" }))).toBe(true);
    expect(hasRealCover(makePost({ image: "https://x.test/y.jpg" }))).toBe(true);
    expect(hasRealCover(makePost({ image: undefined }))).toBe(false);
    expect(hasRealCover(makePost({ image: "/placeholder.svg" }))).toBe(false);
    expect(
      hasRealCover(makePost({ image: "/placeholder.svg?height=400" })),
    ).toBe(false);
  });
});

describe("postCoverImage", () => {
  it("returns the real cover as a same-origin path", () => {
    expect(postCoverImage(makePost({ image: "/images/cover.png" }))).toBe(
      "/images/cover.png",
    );
  });

  it("falls back to the generated Open Graph route when there is no cover", () => {
    expect(postCoverImage(makePost({ image: undefined }))).toBe(
      "/blog/mi-post/opengraph-image",
    );
  });

  it("treats a placeholder cover as no cover", () => {
    expect(
      postCoverImage(makePost({ image: "/placeholder.svg?height=400" })),
    ).toBe("/blog/mi-post/opengraph-image");
  });
});
