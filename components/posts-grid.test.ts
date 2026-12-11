import { describe, expect, it } from "vitest";

import {
  POSTS_PER_PAGE,
  hasMorePosts,
  initialVisibleCount,
  nextVisibleCount,
  visiblePosts,
} from "./posts-grid";

interface Item {
  slug: string;
}

const makePosts = (count: number): Item[] =>
  Array.from({ length: count }, (_, index) => ({ slug: `post-${index + 1}` }));

const slugs = (posts: Item[]): string[] => posts.map((post) => post.slug);

describe("posts grid pagination", () => {
  it("starts with the first page and reports more posts", () => {
    const posts = makePosts(13);

    const count = initialVisibleCount(posts.length);

    expect(count).toBe(POSTS_PER_PAGE);
    expect(slugs(visiblePosts(posts, count))).toEqual([
      "post-1",
      "post-2",
      "post-3",
      "post-4",
      "post-5",
      "post-6",
    ]);
    expect(hasMorePosts(count, posts.length)).toBe(true);
  });

  it("shows everything on the first page when the collection does not fill it", () => {
    expect(initialVisibleCount(4)).toBe(4);
    expect(hasMorePosts(4, 4)).toBe(false);
    expect(initialVisibleCount(0)).toBe(0);
    expect(hasMorePosts(0, 0)).toBe(false);
  });

  it("appends the next page without repeating a post and stops at the end", () => {
    const posts = makePosts(13);
    const seen: string[] = [];

    let count = initialVisibleCount(posts.length);
    seen.push(...slugs(visiblePosts(posts, count)));

    while (hasMorePosts(count, posts.length)) {
      count = nextVisibleCount(count, posts.length);
      seen.push(...slugs(visiblePosts(posts, count)).slice(seen.length));
    }

    expect(seen).toEqual(slugs(posts));
    expect(new Set(seen).size).toBe(posts.length);
    // 6 -> 12 -> 13: the last page is partial and then no more pages remain.
    expect(count).toBe(13);
    expect(hasMorePosts(count, posts.length)).toBe(false);
  });

  it("never grows past the collection", () => {
    const posts = makePosts(13);

    expect(nextVisibleCount(12, 13)).toBe(13);
    expect(nextVisibleCount(13, 13)).toBe(13);
    expect(visiblePosts(posts, 99)).toHaveLength(13);
  });
});
