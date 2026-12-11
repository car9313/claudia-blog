import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { PostSummary } from "@/lib/posts.types";

import { PostIndex } from "./post-index";
import { PostsGrid } from "./posts-grid";

function makePost(index: number): PostSummary {
  return {
    id: `id-${index}`,
    slug: `post-${index}`,
    title: `Título ${index}`,
    excerpt: `Resumen ${index}`,
    category: "React",
    author: "Claudia",
    tags: ["react"],
    readTime: "5 min",
    date: `0${index} ene 2026`,
    dateRaw: `2026-01-0${index}`,
  };
}

const posts = [makePost(1), makePost(2), makePost(3)];

const render = (node: React.ReactElement): string =>
  renderToStaticMarkup(node);

describe("PostIndex", () => {
  it("renders one numbered row per post, in order, in an ordered list", () => {
    const html = render(<PostIndex posts={posts} />);

    expect(html).toContain("<ol");
    expect(html).toContain("<li");
    expect(html.match(/<li/g)).toHaveLength(3);

    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain("Título 1");
    expect(html).toContain("Título 3");
    expect(html).toContain('href="/blog/post-1"');
    expect(html).toContain('href="/blog/post-3"');

    // El orden del documento sigue el orden de la colección.
    expect(html.indexOf("Título 1")).toBeLessThan(html.indexOf("Título 2"));
    expect(html.indexOf("Título 2")).toBeLessThan(html.indexOf("Título 3"));
  });

  it("keeps the numbering when a page is appended", () => {
    const html = render(<PostIndex posts={posts} startIndex={6} />);

    // La numeración mira solo la celda del número: la fecha del fixture empieza
    // con "01", así que un `not.toContain("01")` global se contradice con el
    // test de la fecha.
    expect(html).toContain(">07<");
    expect(html).toContain(">09<");
    expect(html).not.toContain(">01<");
  });

  it("shows the date, the category and the reading time in each row", () => {
    const html = render(<PostIndex posts={posts} />);

    expect(html).toContain("01 ene 2026");
    expect(html).toContain("React");
    expect(html).toContain("5 min");
  });

  it("never renders a cover image inside the index", () => {
    const html = render(<PostIndex posts={posts} />);

    expect(html).not.toContain("<img");
  });

  it("hints the destination with a decorative arrow and still opens one link", () => {
    const html = render(<PostIndex posts={[makePost(1)]} />);

    const arrow = html.match(/<span[^>]*index-row-arrow[^>]*>/)?.[0] ?? "";

    expect(arrow).toContain('aria-hidden="true"');

    // La flecha no es una puerta nueva: la fila sigue teniendo un solo enlace.
    expect(html.match(/href="\/blog\//g)).toHaveLength(1);
    expect(html).not.toContain("<button");
  });
});

describe("PostsGrid empty state", () => {
  it("tells the reader there is nothing in this category", () => {
    const html = render(<PostsGrid posts={[]} />);

    expect(html).toContain("No hay artículos en esta categoría");
  });
});

describe("series label in the index", () => {
  it("names the series when the post belongs to one", () => {
    const html = render(
      <PostIndex posts={[{ ...makePost(1), series: "SafeImage", seriesOrder: 2 }]} />,
    );

    expect(html).toContain("Serie · SafeImage");
  });

  it("adds no series label to a standalone post", () => {
    expect(render(<PostIndex posts={[makePost(1)]} />)).not.toContain("Serie ·");
  });
});
