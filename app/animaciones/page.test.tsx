import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MotionProbe } from "@/components/motion-probe";

import AnimacionesPage, { metadata } from "./page";

const html = renderToStaticMarkup(<AnimacionesPage />);

/** Mira el atributo `class`, no la copia: el nombre en mono no es la demo. */
function hasClass(source: string, name: string): boolean {
  const attributes = source.match(/class="[^"]*"/g) ?? [];

  return attributes.some((attribute) =>
    attribute.slice(7, -1).split(/\s+/).includes(name),
  );
}

describe("/animaciones", () => {
  it("stays out of search engines", () => {
    expect(metadata.title).toBe("Movimiento");
    expect(metadata.robots).toMatchObject({ index: false, follow: false });
  });

  it("shows one real demo per shipped interaction", () => {
    for (const name of [
      "plate",
      "edge-link--prev",
      "edge-link--next",
      "filter-ink",
      "link-ink",
    ]) {
      expect(hasClass(html, name), `falta la clase .${name} en la demo`).toBe(true);
    }

    // La marca de tinta solo se dibuja en el filtro activo.
    expect(html).toContain('aria-current="page"');
  });

  it("renders the probe's server placeholder", () => {
    expect(html).toContain("Comprobando…");
    expect(renderToStaticMarkup(<MotionProbe />)).toContain("Comprobando…");
  });

  it("renders the client probe inside the page tree without throwing", () => {
    expect(() => renderToStaticMarkup(<AnimacionesPage />)).not.toThrow();
  });

  it("gives the author a way to replay the plate and to hold the hover states", () => {
    // La página es una herramienta de revisión: lo que se mira tiene que poder
    // repetirse o congelarse sin perseguir el ratón.
    expect(html).toContain("Repetir");
    expect(html).toContain("Mostrar estado");
    expect(html).toContain('data-demo-state="idle"');
  });
});
