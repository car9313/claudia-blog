import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: <T,>(fn: T): T => fn }));

import {
  getSeriesInfoFromAll,
  getSeriesPostsFromAll,
  parsePostFile,
} from "./posts.server";
import { PostValidationError } from "./frontmatter";
import type { Post } from "./posts.types";

const FRONTMATTER = [
  'title: "Un post"',
  'excerpt: "Resumen"',
  'date: "2026-01-01"',
  'category: "React"',
  'author: "Claudia"',
  "tags: [nextjs]",
];

function parse(extra: string[] = [], fileName = "un-post.md"): Post {
  const yaml = ["---", ...FRONTMATTER, ...extra, "---", "", "Cuerpo del post."].join("\n");

  return parsePostFile(fileName, yaml);
}

function post(overrides: Partial<Post> & { slug: string; dateRaw: string }): Post {
  return {
    id: overrides.slug,
    title: overrides.slug,
    excerpt: "Resumen",
    content: "Cuerpo",
    category: "React",
    author: "Claudia",
    tags: ["nextjs"],
    readTime: "1 min",
    date: "01/01/2026",
    published: true,
    ...overrides,
  } as Post;
}

describe("series declared in the frontmatter", () => {
  it("reads the series name and its position", () => {
    const parsed = parse(['series: "SafeImage"', "seriesOrder: 2"]);

    expect(parsed.series).toBe("SafeImage");
    expect(parsed.seriesOrder).toBe(2);
  });

  it("leaves a post without a series untouched", () => {
    expect(parse().series).toBeUndefined();
    expect(parse().seriesOrder).toBeUndefined();
  });

  it("rejects a blank series name", () => {
    expect(() => parse(['series: "  "'])).toThrow(PostValidationError);
    expect(() => parse(['series: "  "'])).toThrow(/series/);
  });

  it("rejects an order that is not a positive integer", () => {
    for (const value of ["0", "-1", "1.5"]) {
      expect(() => parse([`seriesOrder: ${value}`])).toThrow(/seriesOrder/);
    }
  });
});

describe("getSeriesPostsFromAll", () => {
  const posts = [
    post({ slug: "tercero", dateRaw: "2026-03-01", series: "SafeImage", seriesOrder: 3 }),
    post({ slug: "primero", dateRaw: "2026-01-01", series: "SafeImage", seriesOrder: 1 }),
    post({ slug: "segundo", dateRaw: "2026-02-01", series: "SafeImage", seriesOrder: 2 }),
    post({ slug: "suelto", dateRaw: "2026-04-01" }),
  ];

  it("returns only that series, in reading order", () => {
    expect(getSeriesPostsFromAll(posts, "SafeImage").map((p) => p.slug)).toEqual([
      "primero",
      "segundo",
      "tercero",
    ]);
  });

  it("returns nothing for an unknown series", () => {
    expect(getSeriesPostsFromAll(posts, "No existe")).toEqual([]);
  });
});

describe("getSeriesInfoFromAll", () => {
  const posts = [
    post({ slug: "primero", dateRaw: "2026-01-01", series: "SafeImage", seriesOrder: 1 }),
    post({ slug: "segundo", dateRaw: "2026-02-01", series: "SafeImage", seriesOrder: 2 }),
    post({ slug: "tercero", dateRaw: "2026-03-01", series: "SafeImage", seriesOrder: 3 }),
    post({ slug: "suelto", dateRaw: "2026-04-01" }),
  ];

  it("reports the position and the total", () => {
    const info = getSeriesInfoFromAll(posts, "segundo");

    expect(info).toMatchObject({ name: "SafeImage", position: 2, total: 3 });
  });

  it("links the previous and next post inside the series", () => {
    const info = getSeriesInfoFromAll(posts, "segundo");

    expect(info?.prev?.slug).toBe("primero");
    expect(info?.next?.slug).toBe("tercero");
  });

  it("has no previous post for the first part and no next for the last", () => {
    expect(getSeriesInfoFromAll(posts, "primero")?.prev).toBeNull();
    expect(getSeriesInfoFromAll(posts, "tercero")?.next).toBeNull();
  });

  it("returns null for a post that belongs to no series", () => {
    expect(getSeriesInfoFromAll(posts, "suelto")).toBeNull();
  });
});

describe("the series that exist in content/posts", () => {
  const dir = path.join(process.cwd(), "content", "posts");
  const posts = readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => parsePostFile(file, readFileSync(path.join(dir, file), "utf8")));

  const series = new Map<string, Post[]>();
  for (const post of posts) {
    if (!post.series) continue;
    series.set(post.series, [...(series.get(post.series) ?? []), post]);
  }

  it("declares an order for every post that declares a series", () => {
    expect(posts.filter((post) => post.series && !post.seriesOrder).map((p) => p.slug)).toEqual([]);
  });

  it("never leaves a series with a single part", () => {
    const lonely = [...series.entries()]
      .filter(([, parts]) => parts.length < 2)
      .map(([name]) => name);

    expect(lonely).toEqual([]);
  });

  it("gives every part of a series its own position", () => {
    const duplicated = [...series.entries()]
      .filter(([, parts]) => new Set(parts.map((p) => p.seriesOrder)).size !== parts.length)
      .map(([name]) => name);

    expect(duplicated).toEqual([]);
  });
});
