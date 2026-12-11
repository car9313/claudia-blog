import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import SobreMiPage, { metadata } from "./page";
import { site } from "@/lib/site";

const html = renderToStaticMarkup(<SobreMiPage />);

/** Palabra completa: `UCI` no puede matchear dentro de "traducirla". */
function mentions(text: string, term: string): boolean {
  return new RegExp(`\\b${term}\\b`, "i").test(text);
}

describe("/sobre-mi", () => {
  it("says what the author does", () => {
    expect(html).toContain("Angular");
    expect(html).toContain("React");
    expect(html).toContain("Claudia");
  });

  it("stays professional: no employer, client or product names", () => {
    const forbidden = ["Datys", "TAWA", "Axentra", "CHIPAAL", "AMAUTA", "PUNKUM", "NAHUAL"];

    expect(forbidden.filter((name) => mentions(html, name))).toEqual([]);
  });

  it("stays professional: no personal location data", () => {
    const forbidden = ["Cuba", "Matanzas", "La Habana", "UCI"];

    expect(forbidden.filter((name) => mentions(html, name))).toEqual([]);
  });

  it("offers the way to follow", () => {
    expect(html).toContain('href="/rss.xml"');
    expect(html).toContain("https://github.com/car9313");
  });

  it("declares its own metadata", () => {
    expect(metadata.title).toBeTruthy();
    expect(metadata.alternates?.canonical).toBe(`${site.url}/sobre-mi`);
  });
});
