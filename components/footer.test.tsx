import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Footer } from "./Footer";

const html = renderToStaticMarkup(<Footer />);

function hrefs(markup: string): string[] {
  return [...markup.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
}

describe("Footer", () => {
  it("links the real GitHub profile, not the platform home", () => {
    expect(hrefs(html)).toContain("https://github.com/car9313");
  });

  it("offers the feed", () => {
    expect(hrefs(html)).toContain("/rss.xml");
  });

  it("never sends a reader to a bare platform URL", () => {
    const platformHomes = [
      "https://github.com",
      "https://twitter.com",
      "https://x.com",
      "https://linkedin.com",
    ];

    expect(hrefs(html).filter((href) => platformHomes.includes(href))).toEqual([]);
  });

  it("keeps the sections reachable", () => {
    expect(hrefs(html)).toEqual(expect.arrayContaining(["/", "/categorias", "/sobre-mi"]));
  });
});
