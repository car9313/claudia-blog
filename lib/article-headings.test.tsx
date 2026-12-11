import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { processMarkdownToReact } from "./markdown";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

/** Cuerpo del post sin frontmatter, que es exactamente lo que renderiza la página. */
function bodyOf(raw: string): string {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
}

const files = readdirSync(POSTS_DIR).filter((file) => file.endsWith(".md"));

describe("heading levels of the real posts", () => {
  it("has posts to check", () => {
    expect(files.length).toBeGreaterThan(10);
  });

  it.each(files)("%s renders no h1 in its body", async (file) => {
    const raw = readFileSync(path.join(POSTS_DIR, file), "utf8");
    const node = await processMarkdownToReact(bodyOf(raw));
    const html = renderToStaticMarkup(
      React.createElement(React.Fragment, null, node),
    );

    // La página ya renderiza el título del frontmatter como único h1.
    expect((html.match(/<h1/g) ?? []).length).toBe(0);
  });
});
