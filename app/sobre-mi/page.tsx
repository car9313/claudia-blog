import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Github, Rss } from "lucide-react";

import { absoluteUrl } from "@/lib/site";

const TITLE = "Sobre mí";
const DESCRIPTION =
  "Desarrolladora de software: cinco años de Angular empresarial y landings en React en producción. Escribo en español sobre lo que construyo y lo que aprendo.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl("/sobre-mi") },
  openGraph: { title: TITLE, description: DESCRIPTION, url: absoluteUrl("/sobre-mi"), type: "profile" },
};

const sections = [
  {
    heading: "Qué hago",
    paragraphs: [
      "Trabajo en el frontend de aplicaciones grandes: permisos por rol, librerías de componentes compartidas, migraciones de Angular 8 a Angular 19 con signals, tableros con gráficos y formularios que no pueden perder lo que la persona ya escribió.",
      "En paralelo construyo sitios de producto y landings con React 19, Next.js y Tailwind: identidad propia, i18n por geolocalización, modo claro y oscuro, y captación de leads que termina en una hoja de cálculo.",
    ],
  },
  {
    heading: "Cómo trabajo",
    paragraphs: [
      "Primero el problema, después el código. Escribo las decisiones en Markdown para poder volver a ellas, mido antes de optimizar y prefiero entender por qué funciona algo antes de copiarlo.",
      "Aprendo construyendo. Casi todo lo que hay en este blog salió de un proyecto real, de un bug que me costó una tarde o de una decisión que tuve que justificar frente a alguien.",
    ],
  },
  {
    heading: "Qué vas a encontrar acá",
    paragraphs: [
      "Series cortas y tutoriales sobre Next.js, React, rendimiento, imágenes y TypeScript, con el código completo y la regla mental que me sirvió, no solo el resultado final.",
      "Escribo en el idioma en el que trabajo y pienso. La mejor documentación está en inglés; la idea de este blog es que no tengas que traducirla para entenderla.",
    ],
  },
];

export default function SobreMiPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-6 pt-16 pb-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
        Sobre mí
      </p>

      <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.1] tracking-[-0.015em] text-foreground md:text-5xl">
        Claudia
      </h1>

      <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">
        Desarrolladora de software. Cinco años construyendo aplicaciones Angular empresariales y
        landings en React que están en producción.
      </p>

      <div className="mt-12 border-t border-foreground pt-10">
        {sections.map(({ heading, paragraphs }) => (
          <section key={heading} className="mb-10 last:mb-0">
            <h2 className="font-serif text-2xl font-normal tracking-[-0.01em] text-foreground">
              {heading}
            </h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 max-w-[66ch] leading-[1.75] text-foreground/90">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <section className="mt-14 border-t border-border pt-8">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
          Seguir
        </h2>
        <div className="mt-4 flex flex-col items-start gap-2">
          <a
            href="https://github.com/car9313"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          </a>
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
          >
            <Rss className="h-4 w-4" aria-hidden="true" />
            Suscribirse por RSS
          </a>
        </div>

        <p className="mt-8 text-sm text-muted-foreground">
          Si querés leer algo primero,{" "}
          <Link href="/" className="text-primary underline-offset-4 hover:underline">
            el índice
          </Link>{" "}
          empieza por lo más reciente, y{" "}
          <Link href="/categorias" className="text-primary underline-offset-4 hover:underline">
            las categorías
          </Link>{" "}
          agrupan por tema.
        </p>
      </section>
    </article>
  );
}
