import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: <T,>(fn: T): T => fn }));

import { parsePostFile } from "./posts.server";
import { START_HERE_SLUGS } from "@/data/start-here";

const dir = path.join(process.cwd(), "content", "posts");
const posts = readdirSync(dir)
  .filter((file) => file.endsWith(".md"))
  .map((file) => parsePostFile(file, readFileSync(path.join(dir, file), "utf8")));

describe("Empezá acá", () => {
  it("curates five posts", () => {
    expect(START_HERE_SLUGS).toHaveLength(5);
  });

  it("has no duplicates", () => {
    expect(new Set(START_HERE_SLUGS).size).toBe(START_HERE_SLUGS.length);
  });

  it("points every curated slug at a published post", () => {
    const missing = START_HERE_SLUGS.filter((slug) => {
      const post = posts.find((candidate) => candidate.slug === slug);
      return !post || !post.published;
    });

    expect(missing).toEqual([]);
  });
});
