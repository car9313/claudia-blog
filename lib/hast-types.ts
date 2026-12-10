// src/lib/hast-types.ts
import type { Node, Parent, Literal } from "unist";
import type { Properties } from "hast";

/**
 * Tipos HAST/UNIST mínimos usados en el proyecto
 * (no dependemos de paquetes externos para los guards)
 */

export interface HastText extends Literal {
  type: "text";
  value: string;
}

export interface HastRaw extends Literal {
  type: "raw" | "html";
  value: string;
}

export interface HastElement extends Parent {
  type: "element";
  tagName: string;
  properties?: Properties;
  children: HastNode[];
}

export type HastNode = HastElement | HastText | HastRaw;

/** Guards */
export function isElement(node: Node | null | undefined): node is HastElement {
  return Boolean(
    node &&
      node.type === "element" &&
      typeof (node as HastElement).tagName === "string",
  );
}

export function isText(node: Node | null | undefined): node is HastText {
  return Boolean(
    node &&
      node.type === "text" &&
      typeof (node as HastText).value === "string",
  );
}

export function isRaw(node: Node | null | undefined): node is HastRaw {
  return Boolean(
    node &&
      (node.type === "raw" || node.type === "html") &&
      typeof (node as HastRaw).value === "string",
  );
}
