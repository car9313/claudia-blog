import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const route = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => route.pathname,
}));

import { MobileBottomNav } from "./mobile-bottom-nav";

/** Las etiquetas de apertura de cada enlace, en el orden del documento. */
function anchors(markup: string): string[] {
  return [...markup.matchAll(/<a\b[^>]*>/g)].map((match) => match[0]);
}

const hrefs = (markup: string): string[] =>
  anchors(markup).map((tag) => tag.match(/href="([^"]*)"/)?.[1] ?? "");

const markup = (): string => renderToStaticMarkup(<MobileBottomNav />);

beforeEach(() => {
  route.pathname = "/";
});

describe("MobileBottomNav", () => {
  it("is a named landmark so the reader can jump to it", () => {
    const html = markup();
    const nav = html.match(/<nav\b[^>]*>/)?.[0] ?? "";

    expect(nav).not.toBe("");
    expect(nav).toMatch(/aria-label="[^"]+"/);
  });

  it("offers the three sections once each, in reading order", () => {
    const html = markup();

    // Inicio, Categorías y Sobre mí, cada uno una sola vez y en ese orden.
    expect(hrefs(html)).toEqual(["/", "/categorias", "/sobre-mi"]);
  });

  it("marks the current section only, and only on its own link", () => {
    route.pathname = "/categorias";

    const current = anchors(markup()).filter((tag) =>
      tag.includes('aria-current="page"'),
    );

    expect(current).toHaveLength(1);
    expect(current[0]).toContain('href="/categorias"');
  });

  it("marks nothing when no section is open, as inside an article", () => {
    route.pathname = "/blog/post-1";

    expect(markup()).not.toContain("aria-current");
  });

  it("draws no image at all", () => {
    expect(markup()).not.toContain("<img");
  });

  it("declares itself mobile-only", () => {
    const nav = markup().match(/<nav\b[^>]*>/)?.[0] ?? "";

    expect(nav).toContain("md:hidden");
  });
});
