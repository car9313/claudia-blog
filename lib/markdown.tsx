// src/lib/markdown.service.tsx
import React, { ReactNode } from "react";
import type { Node, Parent } from "unist";
import { visit } from "unist-util-visit";
import { unified } from "unified";

import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";

import rehypePrettyCode from "rehype-pretty-code";
import rehypeReact from "rehype-react";
import rehypeSanitize from "rehype-sanitize";
import { bundledLanguages } from "shiki";

import { jsx, jsxs, Fragment } from "react/jsx-runtime";

import { BlogImage } from "@/components/blog-image";
import { CodeBlock } from "@/components/code-block";

import {
  HastElement,
  HastNode,
  isElement,
  isText,
  isRaw,
} from "@/lib/hast-types";

/* --- Utilidades recursivas --- */
const BLOCKING_TAGS = [
  "img",
  "figure",
  "figcaption",
  "picture",
  "video",
  "iframe",
  "object",
];

function containsBlockingTag(
  node: HastNode | Node | null | undefined,
): boolean {
  if (!node) return false;

  if (isText(node)) return false;

  if (isRaw(node)) {
    const val = String(node.value ?? "");
    return /\<(img|figure|figcaption|picture|video|iframe|object)\b/i.test(val);
  }

  if (isElement(node)) {
    const tag = (node.tagName || "").toLowerCase();
    if (BLOCKING_TAGS.includes(tag)) return true;
    const children = node.children ?? [];
    return children.some((c) => containsBlockingTag(c));
  }

  return false;
}

function isOnlyImages(node: HastNode | Node | null | undefined): boolean {
  if (!node) return false;
  if (isText(node)) return (node.value ?? "").trim() === "";
  if (isRaw(node)) {
    const val = String(node.value ?? "").trim();
    return /^(\s*<\s*(figure|img|picture)\b[\s\S]*>[\s\S]*<\/\s*figure\s*>\s*|\s*<\s*img\b[\s\S]*\/?>\s*)$/i.test(
      val,
    );
  }
  if (isElement(node)) {
    const tag = (node.tagName || "").toLowerCase();
    if (["img", "picture", "figure"].includes(tag)) return true;
    const children = node.children ?? [];
    if (children.length === 0) return false;
    return children.every((c) => isOnlyImages(c));
  }
  return false;
}

/** Recorre recursivamente un conjunto de nodos y marca las img element con data-inline=true */
function markInlineImagesRecursively(nodes: HastNode[]) {
  for (const child of nodes) {
    if (isElement(child)) {
      const tag = (child.tagName || "").toLowerCase();
      if (tag === "img") {
        child.properties = {
          ...(child.properties || {}),
          ["data-inline"]: true,
        };
      } else {
        if (child.children && child.children.length > 0) {
          markInlineImagesRecursively(child.children as HastNode[]);
        }
      }
    } else if (isRaw(child)) {
      // no podemos manipular raw/html fácilmente; lo dejamos
    }
  }
}

/* --- Plugin: convert <p> con imágenes en div + marcar inline images en párrafos mixtos --- */
export function extractImagesFromParagraphs() {
  return (tree: Node) => {
    if (!tree || typeof tree !== "object") return;
    if (!("children" in tree)) return;

    // Tipamos `tree` como Parent para no usar `any`.
    visit(
      tree as Parent,
      "element",
      (node: Node, index: number | null, parent: Parent | null) => {
        if (!parent || index === null || index === undefined) return;
        if (!isElement(node)) return;
        if (node.tagName !== "p") return;

        const children = node.children ?? [];

        // ¿hay nodos bloqueantes (img/figure/raw con img ...)?
        const hasBlocked = children.some((c) => containsBlockingTag(c));
        if (!hasBlocked) return;

        // ¿el párrafo es solo imágenes (bloque) o mixto (texto + imagen)?
        const onlyImgs = children.every((c) => isOnlyImages(c));

        if (onlyImgs) {
          // Reemplaza <p> por <div class="image-container"> conservando hijos
          parent.children[index] = {
            type: "element",
            tagName: "div",
            properties: { className: ["image-container"] },
            children: children,
          } as HastElement;
        } else {
          // Antes de reemplazar, MARCAMOS las imágenes dentro del párrafo como INLINE
          markInlineImagesRecursively(children as HastNode[]);

          parent.children[index] = {
            type: "element",
            tagName: "div",
            properties: {
              ...node.properties,
              className: [
                ...toClassNameList(node.properties?.className),
                "paragraph-with-images",
              ],
            },
            children: children,
          } as HastElement;
        }
      },
    );
  };
}

/**
 * `properties.className` en HAST puede ser string, array de string/number o
 * booleano. Lo normalizamos a una lista de clases antes de extenderlo.
 */
function toClassNameList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === "string") return value.split(/\s+/).filter(Boolean);
  return [];
}

/* --- Plugin: un solo h1 por artículo, y es el del frontmatter --- */

/**
 * La página del artículo ya renderiza el título desde el frontmatter, así que el
 * cuerpo no puede aportar ningún `h1`: un `# Título` al principio repetiría el
 * título en pantalla, y cualquier otro `# ...` más abajo dejaría dos o más
 * encabezados de nivel 1 en el documento. Por eso el primer `h1` del cuerpo se
 * descarta y el resto baja a `h2`. Los demás niveles no se tocan y el contenido
 * del post no se reescribe.
 */
export function normalizeHeadingLevels() {
  return (tree: Node) => {
    if (!("children" in tree)) return;

    const children = (tree as Parent).children;
    let index = 0;

    // Los saltos de línea sueltos antes del título no cuentan como bloque.
    while (index < children.length) {
      const node = children[index];
      const value = "value" in node ? String(node.value ?? "") : "";
      if (node.type === "text" && value.trim() === "") {
        index += 1;
        continue;
      }
      break;
    }

    const first = children[index];
    if (
      first &&
      first.type === "heading" &&
      "depth" in first &&
      first.depth === 1
    ) {
      children.splice(index, 1);
    }

    visit(tree as Parent, "heading", (node: Node) => {
      if ("depth" in node && node.depth === 1) {
        (node as { depth: number }).depth = 2;
      }
    });
  };
}

/* --- Tipos para rehype-react components --- */
type RehypeImgProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  "data-inline"?: boolean | "true" | "false";
  dataInline?: boolean | "true" | "false";
};

type PreProps = React.ComponentPropsWithoutRef<"pre"> & {
  children?: React.ReactNode;
};

/* --- Configuración del pipeline --- */

const PRETTY_CODE_OPTIONS = {
  defaultLang: "txt",
  theme: { light: "github-light", dark: "github-dark" },
};

const REHYPE_REACT_OPTIONS = {
  jsx,
  jsxs,
  Fragment,
  components: {
    img: (props: RehypeImgProps) => {
      const rawInline = props["data-inline"] ?? props.dataInline ?? false;
      const inline = rawInline === true || rawInline === "true";
      return (
        <BlogImage
          src={String(props.src ?? "")}
          alt={String(props.alt ?? "")}
          width={props.width ? Number(props.width) : undefined}
          height={props.height ? Number(props.height) : undefined}
          inline={inline}
        />
      );
    },
    pre: (props: PreProps) => <CodeBlock {...props} />,
  },
};

const LANGUAGE_CLASS = /^language-(.+)$/;

/**
 * Degradación por bloque: si shiki no conoce el lenguaje, el bloque se marca
 * como `txt` en vez de hacer fallar el artículo entero.
 */
function normalizeCodeLanguages() {
  return (tree: Node) => {
    visit(tree as Parent, "element", (node: Node) => {
      if (!isElement(node) || node.tagName !== "code") return;

      const classes = toClassNameList(node.properties?.className);
      const current = classes.find((c) => LANGUAGE_CLASS.test(c));
      if (!current) return;

      const language = current.replace(LANGUAGE_CLASS, "$1").toLowerCase();
      if (language in bundledLanguages) return;

      node.properties = {
        ...node.properties,
        className: classes.map((c) => (c === current ? "language-txt" : c)),
      };
    });
  };
}

async function renderContent(
  content: string,
  highlight: boolean,
): Promise<ReactNode> {
  if (highlight) {
    const highlighted = await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(normalizeHeadingLevels)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeSanitize)
      .use(normalizeCodeLanguages)
      .use(rehypePrettyCode, PRETTY_CODE_OPTIONS)
      .use(extractImagesFromParagraphs)
      .use(rehypeReact, REHYPE_REACT_OPTIONS)
      .process(content);

    return highlighted.result as ReactNode;
  }

  const plain = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(normalizeHeadingLevels)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSanitize)
    .use(normalizeCodeLanguages)
    .use(extractImagesFromParagraphs)
    .use(rehypeReact, REHYPE_REACT_OPTIONS)
    .process(content);

  return plain.result as ReactNode;
}

/* --- Cache acotada: el mismo contenido no se re-parsea en cada render --- */
const CACHE_LIMIT = 32;
const markdownCache = new Map<string, Promise<ReactNode>>();

function readCached(content: string): Promise<ReactNode> | undefined {
  const hit = markdownCache.get(content);
  if (!hit) return undefined;

  // Refresca la recencia para que la evicción sea LRU aproximada.
  markdownCache.delete(content);
  markdownCache.set(content, hit);

  return hit;
}

function writeCached(content: string, value: Promise<ReactNode>): void {
  markdownCache.set(content, value);

  while (markdownCache.size > CACHE_LIMIT) {
    const oldest = markdownCache.keys().next().value;
    if (oldest === undefined) break;
    markdownCache.delete(oldest);
  }
}

/* --- Pipeline principal (Markdown -> ReactNode) --- */
export async function processMarkdownToReact(
  content: string,
): Promise<ReactNode> {
  const cached = readCached(content);
  if (cached) return cached;

  const pending = renderContent(content, true)
    .catch((error: unknown) => {
      console.error(
        "Falló el resaltado de markdown, se reintenta sin resaltado:",
        error,
      );
      return renderContent(content, false);
    })
    .catch((error: unknown) => {
      console.error("Error procesando markdown:", error);
      return <div className="prose">Error al procesar el contenido.</div>;
    });

  writeCached(content, pending);

  return pending;
}
