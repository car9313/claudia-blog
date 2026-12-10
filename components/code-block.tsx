import React from "react";
import { CopyButton } from "./copy-button";

type CodeBlockProps = React.ComponentPropsWithoutRef<"pre"> & {
  children?: React.ReactNode;
  "data-language"?: string;
  "data-theme"?: string;
};

/**
 * Aplana un árbol de React a texto plano.
 * rehype-pretty-code envuelve cada línea en un `<span data-line>`: al aplanar
 * hay que reponer el salto de línea o el código copiado sale todo pegado.
 */
export function flattenText(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") {
    return "";
  }
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenText).join("");

  if (typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: React.ReactNode; [key: string]: unknown } })
      .props;
    const text = flattenText(props?.children);

    return props && "data-line" in props ? `${text}\n` : text;
  }

  return "";
}

/** Texto del código listo para copiar: aplanado y sin saltos de línea finales. */
export function getCodeText(children: React.ReactNode): string {
  return flattenText(children).replace(/\n+$/, "");
}

function getLanguage(className: CodeBlockProps["className"], props: CodeBlockProps): string {
  if (props["data-language"]) return String(props["data-language"]);

  const cls = Array.isArray(className)
    ? className.join(" ")
    : String(className ?? "");
  const match = cls.match(/language-([\w-]+)/);

  return match ? match[1] : "text";
}

export function CodeBlock({ children, className, ...props }: CodeBlockProps) {
  const language = getLanguage(className, props);

  return (
    <div className="code-block-wrapper my-6">
      <div className="code-block-header flex items-center justify-between px-4 py-2 border-b border-border/50">
        <span className="code-block-language text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {language}
        </span>
        <CopyButton code={getCodeText(children)} />
      </div>
      <pre className={className} {...props}>
        {children}
      </pre>
    </div>
  );
}
