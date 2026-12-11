import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { processMarkdownToReact } from "./markdown";
import { flattenText, getCodeText } from "@/components/code-block";

async function render(markdown: string): Promise<string> {
  const node = await processMarkdownToReact(markdown);
  return renderToStaticMarkup(
    React.createElement(React.Fragment, null, node),
  );
}

describe("processMarkdownToReact", () => {
  it("drops the leading h1 so the article renders a single heading level 1", async () => {
    const html = await render(
      ["# Búsquedas seguras en Next.js", "", "Texto del cuerpo."].join("\n"),
    );

    expect(html).not.toContain("Búsquedas seguras en Next.js");
    expect(html).not.toContain("<h1");
    expect(html).toContain("Texto del cuerpo.");
  });

  it("demotes an h1 that appears later in the body to h2", async () => {
    const html = await render(
      ["Párrafo inicial.", "", "# Un título posterior"].join("\n"),
    );

    expect(html).not.toContain("<h1");
    expect(html).toContain("<h2");
    expect(html).toContain("Un título posterior");
  });

  it("leaves deeper headings untouched", async () => {
    const html = await render(["## Dos", "", "### Tres"].join("\n"));

    expect(html).toContain("<h2");
    expect(html).toContain("<h3");
  });

  it("keeps a leading h2", async () => {
    const html = await render(["## Una sección", "", "Texto."].join("\n"));

    expect(html).toContain("<h2");
    expect(html).toContain("Una sección");
  });

  it("still renders the rest of the post when a code block cannot be highlighted", async () => {
    const markdown = [
      "## Un título",
      "",
      "Texto antes del bloque.",
      "",
      "```lenguaje-que-no-existe",
      "const a = 1;",
      "```",
      "",
      "Texto después del bloque.",
    ].join("\n");

    const html = await render(markdown);

    expect(html).toContain("Un título");
    expect(html).toContain("Texto antes del bloque.");
    expect(html).toContain("Texto después del bloque.");
    expect(html).not.toContain("Error al procesar el contenido.");
  });

  it("highlights a known language", async () => {
    const html = await render("```ts\nconst a: number = 1;\n```");

    expect(html).toContain("code-block-wrapper");
    // Shiki con dos themes emite variables CSS por token en vez de color inline.
    expect(html).toMatch(/<span[^>]*style="[^"]*(color:|--shiki)/);
  });

  it("highlights a block that declares no language at all", async () => {
    const html = await render("```\nconst a = 1;\n```");

    expect(html).toContain("code-block-wrapper");
    expect(html).not.toContain("Error al procesar el contenido.");
  });

  it("returns the cached result for the same content", async () => {
    const markdown = "## Contenido cacheado\n\nUn párrafo.";

    const first = await processMarkdownToReact(markdown);
    const second = await processMarkdownToReact(markdown);

    expect(second).toBe(first);
  });

  it("does not cache different content under the same entry", async () => {
    const a = await processMarkdownToReact("## Uno");
    const b = await processMarkdownToReact("## Dos");

    expect(a).not.toBe(b);
    expect(renderToStaticMarkup(React.createElement(React.Fragment, null, b))).toContain(
      "Dos",
    );
  });

  it("marks the image wrapper so each overlay can find its own image", async () => {
    const html = await render("![Captura del editor](/placeholder.svg)");

    expect(html).toContain("data-blog-image");
    expect(html).toContain('<img');
  });
});

describe("flattenText", () => {
  it("returns a plain string unchanged", () => {
    expect(flattenText("const a = 1;")).toBe("const a = 1;");
  });

  it("walks a nested rehype-pretty-code tree and keeps one line per data-line span", () => {
    const tree = React.createElement(
      "code",
      null,
      React.createElement(
        "span",
        { "data-line": "" },
        React.createElement("span", { style: { color: "#fff" } }, "const a = 1;"),
      ),
      React.createElement(
        "span",
        { "data-line": "" },
        React.createElement("span", { style: { color: "#fff" } }, "const b = 2;"),
      ),
    );

    expect(flattenText(tree)).toBe("const a = 1;\nconst b = 2;\n");
  });

  it("drops the trailing newline from the text that gets copied", () => {
    const tree = React.createElement(
      "code",
      null,
      React.createElement(
        "span",
        { "data-line": "" },
        React.createElement("span", null, "const a = 1;"),
      ),
    );

    expect(getCodeText(tree)).toBe("const a = 1;");
  });

  it("joins arrays and ignores nullish children", () => {
    expect(flattenText(["a", null, "b", undefined, 1])).toBe("ab1");
  });
});
