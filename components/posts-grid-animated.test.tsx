// @vitest-environment jsdom
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Post } from "@/lib/posts.types";

import { PostsGridAnimated } from "./posts-grid-animated";

const makePosts = (count: number): Post[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `id-${index + 1}`,
    slug: `post-${index + 1}`,
    title: `Artículo ${index + 1}`,
    excerpt: "Resumen del artículo",
    content: "",
    category: "Frontend",
    author: "Claudia",
    tags: ["react"],
    readTime: "5 min",
    date: "1 de enero de 2026",
    dateRaw: "2026-01-01",
    published: true,
  }));

const renderedCards = (container: HTMLElement): number =>
  container.querySelectorAll('a[href^="/blog/"]').length;

afterEach(cleanup);

describe("PostsGridAnimated", () => {
  beforeEach(() => {
    // jsdom does not implement IntersectionObserver; the grid must not depend on
    // it firing during tests.
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });

  it("renders every post into the server HTML so crawlers and no-JS users see them all", () => {
    const html = renderToStaticMarkup(
      <PostsGridAnimated posts={makePosts(9)} enableInfiniteScroll />,
    );

    for (let index = 1; index <= 9; index += 1) {
      expect(html).toContain(`Artículo ${index}`);
    }
  });

  it("collapses to the first page after hydration and loads more on demand", () => {
    const { container, getByRole, getByText, queryByRole } = render(
      <PostsGridAnimated posts={makePosts(13)} enableInfiniteScroll />,
    );

    expect(renderedCards(container)).toBe(6);
    const status = getByText("Mostrando 6 de 13 artículos");
    expect(status.getAttribute("aria-live")).toBe("polite");

    fireEvent.click(getByRole("button", { name: /cargar más/i }));
    expect(renderedCards(container)).toBe(12);
    expect(getByText("Mostrando 12 de 13 artículos")).toBeTruthy();

    fireEvent.click(getByRole("button", { name: /cargar más/i }));
    expect(renderedCards(container)).toBe(13);
    expect(queryByRole("button", { name: /cargar más/i })).toBeNull();
  });

  it("hides the decorative loading dots from assistive tech", () => {
    const { container } = render(
      <PostsGridAnimated posts={makePosts(13)} enableInfiniteScroll />,
    );

    const dots = Array.from(container.querySelectorAll(".animate-pulse"));
    expect(dots).toHaveLength(3);
    for (const dot of dots) {
      expect(dot.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it("does not paginate when infinite scroll is disabled", () => {
    const { container, queryByRole } = render(
      <PostsGridAnimated posts={makePosts(13)} />,
    );

    expect(renderedCards(container)).toBe(6);
    expect(queryByRole("button", { name: /cargar más/i })).toBeNull();
  });
});
