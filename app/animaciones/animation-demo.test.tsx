import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AnimationDemo } from "./animation-demo";

const replayDemo = (
  <AnimationDemo replay>
    <p className="plate">Una cabecera de ejemplo</p>
  </AnimationDemo>
);

describe("AnimationDemo", () => {
  it("renders the replay control that re-runs the entry animation", () => {
    const html = renderToStaticMarkup(replayDemo);

    expect(html).toContain("Repetir");
    expect(html).toContain("Una cabecera de ejemplo");
    expect(html).toContain('type="button"');
  });

  it("renders the end-state toggle only for the demos that get one", () => {
    const withToggle = renderToStaticMarkup(
      <AnimationDemo endStateLabel="Mostrar estado">
        <p>demo</p>
      </AnimationDemo>,
    );

    expect(withToggle).toContain("Mostrar estado");
    expect(withToggle).toContain('aria-pressed="false"');

    // El botón de repetir solo existe donde hay algo que repetir.
    expect(withToggle).not.toContain("Repetir");
    expect(renderToStaticMarkup(replayDemo)).not.toContain("Mostrar estado");
  });

  it("keeps the server snapshot stable, so the client cannot mismatch it", () => {
    const first = renderToStaticMarkup(replayDemo);
    const second = renderToStaticMarkup(replayDemo);

    // Nada de `window` ni de `Date.now()` en el primer render: el marcado sale
    // igual dos veces seguidas y el estado inicial es declarativo.
    expect(second).toBe(first);
    expect(first).toContain('data-demo-state="idle"');
    expect(first).not.toContain('data-demo-state="shown"');

    expect(renderToStaticMarkup(
      <AnimationDemo endStateLabel="Mostrar estado">
        <p>demo</p>
      </AnimationDemo>,
    )).toContain('data-demo-state="idle"');
  });
});
