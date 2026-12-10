import fs from "node:fs/promises";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

// `next/cache` needs the Next.js runtime; the data layer is tested without it.
const cacheMock = vi.hoisted(() => ({
  entries: [] as { keys: unknown; options: unknown }[],
  revalidated: [] as string[],
}));

vi.mock("next/cache", () => ({
  unstable_cache: <T>(fn: T, keys?: unknown, options?: unknown): T => {
    cacheMock.entries.push({ keys, options });
    return fn;
  },
  revalidateTag: (tag: string) => {
    cacheMock.revalidated.push(tag);
  },
}));

import {
  assertCoverExists,
  computeReadTime,
  findPostInAll,
  getAllCategories,
  getPostsByCategoryFromAll,
  getPrevNextFromAll,
  getRelatedPostsFromAll,
  parsePostFile,
  revalidatePosts,
  searchPosts,
  searchPostsFromAll,
  sortByDateDesc,
} from "./posts.server";
import type { Post } from "./posts.types";

function makePost(overrides: Partial<Post> & { slug: string }): Post {
  return {
    id: overrides.slug,
    title: `Post ${overrides.slug}`,
    excerpt: "",
    content: "",
    category: "React",
    author: "Claudia",
    tags: [],
    readTime: "5 min",
    date: "01/01/2026",
    dateRaw: "2026-01-01",
    published: true,
    ...overrides,
  };
}

const fullFrontmatter = `---
title: Un título
excerpt: Una descripción
date: 2026-01-08
category: Next.js
author: Claudia
tags: [react, testing]
readTime: 7 min
image: /cover.png
---

Cuerpo del post.`;

describe("parsePostFile", () => {
  it("derives the slug from the file name", () => {
    expect(parsePostFile("mi-post.md", fullFrontmatter).slug).toBe("mi-post");
  });

  it("maps frontmatter fields and keeps the body", () => {
    const post = parsePostFile("mi-post.md", fullFrontmatter);

    expect(post).toMatchObject({
      id: "mi-post",
      title: "Un título",
      excerpt: "Una descripción",
      category: "Next.js",
      author: "Claudia",
      tags: ["react", "testing"],
      readTime: "7 min",
      image: "/cover.png",
    });
    expect(post.content.trim()).toBe("Cuerpo del post.");
  });

  it("formats the date for display and keeps the iso form", () => {
    const post = parsePostFile("mi-post.md", fullFrontmatter);

    expect(post.date).toBe("08/01/2026");
    expect(post.dateRaw).toBe("2026-01-08");
  });

  it("treats a missing published flag as published", () => {
    expect(parsePostFile("a.md", fullFrontmatter).published).toBe(true);
  });

  it("honours an explicit published: false", () => {
    const raw = `---
title: Borrador
excerpt: Un borrador
date: 2026-01-08
category: React
author: Claudia
tags: [react]
published: false
---
`;
    expect(parsePostFile("a.md", raw).published).toBe(false);
  });

  it("keeps image, readTime and published optional", () => {
    const raw = `---
title: Sólo lo obligatorio
excerpt: Una descripción
date: 2026-01-08
category: React
author: Claudia
tags: [react]
---

Cuerpo.`;
    const post = parsePostFile("a.md", raw);

    expect(post.image).toBeUndefined();
    expect(post.published).toBe(true);
    expect(post.dateRaw).toBe("2026-01-08");
  });
});

describe("frontmatter validation", () => {
  const valid = `---
title: Un título
excerpt: Una descripción
date: 2026-01-08
category: React
author: Claudia
tags: [react]
---

Cuerpo.`;

  function withoutField(field: string): string {
    return valid
      .split("\n")
      .filter((line) => !line.startsWith(`${field}:`))
      .join("\n");
  }

  it("names the file and the field when a required field is missing", () => {
    expect(() => parsePostFile("roto.md", withoutField("title"))).toThrow(
      /roto\.md/,
    );
    expect(() => parsePostFile("roto.md", withoutField("title"))).toThrow(
      /title/,
    );
    expect(() => parsePostFile("roto.md", withoutField("excerpt"))).toThrow(
      /excerpt/,
    );
    expect(() => parsePostFile("roto.md", withoutField("author"))).toThrow(
      /author/,
    );
    expect(() => parsePostFile("roto.md", withoutField("tags"))).toThrow(
      /tags/,
    );
  });

  it("rejects an unparseable date instead of defaulting to today", () => {
    const raw = valid.replace("date: 2026-01-08", "date: no-es-una-fecha");

    expect(() => parsePostFile("roto.md", raw)).toThrow(/date/);
  });

  it("rejects an impossible calendar date", () => {
    // Quoted on purpose: an unquoted invalid date is normalised by the YAML
    // parser before validation can observe it.
    const raw = valid.replace("date: 2026-01-08", 'date: "2026-02-31"');

    expect(() => parsePostFile("roto.md", raw)).toThrow(/date/);
  });

  it("rejects a category outside the closed taxonomy and lists the valid ones", () => {
    const raw = valid.replace("category: React", "category: Inventada");

    expect(() => parsePostFile("roto.md", raw)).toThrow(/category/);
    expect(() => parsePostFile("roto.md", raw)).toThrow(/React/);
  });

  it("rejects an empty tag list", () => {
    const raw = valid.replace("tags: [react]", "tags: []");

    expect(() => parsePostFile("roto.md", raw)).toThrow(/tags/);
  });

  it("rejects a blank required string", () => {
    const raw = valid.replace("title: Un título", 'title: "  "');

    expect(() => parsePostFile("roto.md", raw)).toThrow(/title/);
  });
});

describe("assertCoverExists", () => {
  it("accepts an existing file under public/", async () => {
    await expect(
      assertCoverExists("a.md", "/placeholder.svg"),
    ).resolves.toBeUndefined();
  });

  it("rejects a local cover that is not in public/", async () => {
    await expect(
      assertCoverExists("a.md", "/images/posts/no-existe.jpg"),
    ).rejects.toThrow(/no-existe\.jpg/);
    await expect(
      assertCoverExists("a.md", "/images/posts/no-existe.jpg"),
    ).rejects.toThrow(/a\.md/);
  });

  it("skips external urls, missing values and the placeholder", async () => {
    await expect(
      assertCoverExists("a.md", "https://images.unsplash.com/x.jpg"),
    ).resolves.toBeUndefined();
    await expect(assertCoverExists("a.md", undefined)).resolves.toBeUndefined();
    await expect(
      assertCoverExists("a.md", "/placeholder.svg?height=400"),
    ).resolves.toBeUndefined();
  });
});

describe("computeReadTime", () => {
  const words = (count: number) =>
    Array.from({ length: count }, () => "palabra").join(" ");

  it("never returns less than one minute", () => {
    expect(computeReadTime("")).toBe("1 min");
    expect(computeReadTime("unas pocas palabras")).toBe("1 min");
  });

  it("rounds to the nearest minute at 200 words per minute", () => {
    expect(computeReadTime(words(200))).toBe("1 min");
    expect(computeReadTime(words(400))).toBe("2 min");
    expect(computeReadTime(words(1000))).toBe("5 min");
  });

  it("prefers the frontmatter readTime when it is declared", () => {
    const raw = `---
title: T
excerpt: E
date: 2026-01-08
category: React
author: Claudia
tags: [react]
readTime: 12 min
---

${words(2000)}`;

    expect(parsePostFile("a.md", raw).readTime).toBe("12 min");
  });

  it("estimates from the body when readTime is not declared", () => {
    const raw = `---
title: T
excerpt: E
date: 2026-01-08
category: React
author: Claudia
tags: [react]
---

${words(400)}`;

    expect(parsePostFile("a.md", raw).readTime).toBe("2 min");
  });
});

describe("sortByDateDesc", () => {
  it("orders newest first without mutating the input", () => {
    const posts = [
      makePost({ slug: "old", dateRaw: "2025-01-01" }),
      makePost({ slug: "new", dateRaw: "2026-01-01" }),
      makePost({ slug: "mid", dateRaw: "2025-06-01" }),
    ];

    expect(sortByDateDesc(posts).map((p) => p.slug)).toEqual([
      "new",
      "mid",
      "old",
    ]);
    expect(posts.map((p) => p.slug)).toEqual(["old", "new", "mid"]);
  });
});

describe("findPostInAll", () => {
  it("returns the post or null", () => {
    const posts = [makePost({ slug: "a" }), makePost({ slug: "b" })];

    expect(findPostInAll(posts, "b")?.slug).toBe("b");
    expect(findPostInAll(posts, "zzz")).toBeNull();
  });
});

describe("getPrevNextFromAll", () => {
  const posts = [
    makePost({ slug: "newest" }),
    makePost({ slug: "middle" }),
    makePost({ slug: "oldest" }),
  ];

  it("returns null neighbours at the edges", () => {
    expect(getPrevNextFromAll(posts, "newest")).toEqual({
      prevPost: posts[1],
      nextPost: null,
    });
    expect(getPrevNextFromAll(posts, "oldest")).toEqual({
      prevPost: null,
      nextPost: posts[1],
    });
  });

  it("returns both neighbours in the middle", () => {
    const { prevPost, nextPost } = getPrevNextFromAll(posts, "middle");

    expect(prevPost?.slug).toBe("oldest");
    expect(nextPost?.slug).toBe("newest");
  });
});

describe("getRelatedPostsFromAll", () => {
  it("scores shared tags and same category, and drops zero scores", () => {
    const current = makePost({
      slug: "current",
      category: "React",
      tags: ["hooks", "state"],
    });
    const posts = [
      current,
      makePost({ slug: "two-tags", category: "React", tags: ["hooks", "state"] }),
      makePost({ slug: "one-tag", category: "React", tags: ["hooks"] }),
      makePost({ slug: "category-only", category: "React" }),
      makePost({ slug: "unrelated", category: "Performance", tags: ["css"] }),
    ];

    const related = getRelatedPostsFromAll(posts, current);

    expect(related.map((p) => p.slug)).toEqual([
      "two-tags",
      "one-tag",
      "category-only",
    ]);
  });

  it("supports a limit", () => {
    const current = makePost({ slug: "current", tags: ["hooks"] });
    const posts = [
      current,
      makePost({ slug: "a", tags: ["hooks"] }),
      makePost({ slug: "b", tags: ["hooks"] }),
    ];

    expect(getRelatedPostsFromAll(posts, current, 1)).toHaveLength(1);
  });
});

describe("searchPostsFromAll", () => {
  const posts = [
    makePost({ slug: "a", title: "Hooks en React", tags: ["hooks"] }),
    makePost({ slug: "b", title: "Next.js", excerpt: "Sobre el app router" }),
    makePost({ slug: "c", title: "TypeScript", tags: ["tipos"] }),
  ];

  it("matches title, excerpt and tags case-insensitively", () => {
    expect(searchPostsFromAll(posts, "hooks").map((p) => p.slug)).toEqual(["a"]);
    expect(searchPostsFromAll(posts, "APP ROUTER").map((p) => p.slug)).toEqual([
      "b",
    ]);
    expect(searchPostsFromAll(posts, "tipos").map((p) => p.slug)).toEqual(["c"]);
  });

  it("returns an empty list for an empty query", () => {
    expect(searchPostsFromAll(posts, "")).toEqual([]);
    expect(searchPostsFromAll(posts, "   ")).toEqual([]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(searchPostsFromAll(posts, "kubernetes")).toEqual([]);
  });
});

describe("getPostsByCategoryFromAll", () => {
  const posts = [
    makePost({ slug: "a", category: "React" }),
    makePost({ slug: "b", category: "Next.js" }),
  ];

  it("returns every post for the pseudo-category Todos", () => {
    expect(getPostsByCategoryFromAll(posts, "Todos")).toHaveLength(2);
  });

  it("filters by exact category", () => {
    expect(getPostsByCategoryFromAll(posts, "Next.js").map((p) => p.slug)).toEqual(
      ["b"],
    );
  });
});

describe("posts cache", () => {
  it("tags the cache and sets a revalidate window, so it can invalidate", () => {
    const [entry] = cacheMock.entries;

    expect(entry).toBeDefined();
    expect(entry.options).toMatchObject({ tags: ["posts"] });
    expect(
      (entry.options as { revalidate?: number }).revalidate,
    ).toBeGreaterThan(0);
  });

  it("exposes revalidatePosts, which invalidates the posts tag", () => {
    revalidatePosts();

    expect(cacheMock.revalidated).toContain("posts");
  });
});

describe("searchPayload", () => {
  it("never ships post bodies to the client", async () => {
    const results = await searchPosts("react");

    expect(results.length).toBeGreaterThan(0);
    for (const result of results) {
      expect(result).not.toHaveProperty("content");
    }
  });
});

describe("getAllCategories", () => {
  it("starts with Todos and lists the configured taxonomy", () => {
    expect(getAllCategories()).toEqual([
      "Todos",
      "Performance",
      "React",
      "JavaScript",
      "TypeScript",
      "Next.js",
      "Tutorial",
    ]);
  });
});

describe("content/posts fixtures", () => {
  it("parses every markdown file in the content directory", async () => {
    const postsDirectory = path.join(process.cwd(), "content", "posts");
    const filenames = (await fs.readdir(postsDirectory)).filter((f) =>
      f.endsWith(".md"),
    );

    expect(filenames.length).toBeGreaterThan(0);

    for (const fileName of filenames) {
      const raw = await fs.readFile(path.join(postsDirectory, fileName), "utf8");
      const post = parsePostFile(fileName, raw);

      expect(post.title.length, `${fileName} has no title`).toBeGreaterThan(0);
      expect(post.slug).toBe(fileName.replace(/\.md$/, ""));
    }
  });
});
