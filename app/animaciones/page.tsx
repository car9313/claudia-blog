import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { MotionProbe } from "@/components/motion-probe";

import { AnimationDemo } from "./animation-demo";

export const metadata: Metadata = {
  title: "Movimiento",
  description:
    "Página interna de demostración: las cuatro micro-interacciones del sitio reunidas para revisarlas a mano. No se enlaza desde ninguna parte del sitio.",
  robots: { index: false, follow: false },
};

type SectionProps = {
  number: string;
  heading: string;
  className: string;
  sentence: string;
  children: ReactNode;
};

function Section({ number, heading, className, sentence, children }: SectionProps) {
  return (
    <section className="mt-14 border-t border-border pt-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
        Interacción {number}
      </p>

      <h2 className="mt-3 font-serif text-2xl font-normal tracking-[-0.01em] text-foreground">
        {heading}
      </h2>

      <p className="mt-2 font-mono text-xs text-primary">{className}</p>

      <p className="mt-4 max-w-[66ch] leading-[1.75] text-foreground/90">{sentence}</p>

      <div className="mt-6">{children}</div>
    </section>
  );
}

/* Showcase interno: no está enlazado desde el navbar, el footer ni ninguna otra
   página. Existe para poder ver las cuatro interacciones de S6 y la lámina de
   S7 sin tener que cazarlas en el sitio real. */
export default function AnimacionesPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-6 pt-16 pb-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
        Interno
      </p>

      <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.1] tracking-[-0.015em] text-foreground md:text-5xl">
        Movimiento
      </h1>

      <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted-foreground">
        Las cuatro micro-interacciones del sitio más la lámina del artículo, reunidas en una sola
        página. Cada sección es el marcado real con su clase real, para poder comprobarla a mano:
        «Repetir» vuelve a lanzar la entrada y «Mostrar estado» deja el hover a la vista.
      </p>

      <MotionProbe />

      <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
        Cuando dice «sí», todas las animaciones del sitio están apagadas a propósito: se respeta la
        preferencia del sistema en vez de ignorarla.
      </p>

      <Section
        number="01"
        heading="La apertura del artículo"
        className=".plate"
        sentence="Dice que el artículo empieza acá: la cabecera entra una sola vez, como una página impresa, sin retrasar la lectura."
      >
        <AnimationDemo replay>
          <div className="plate border border-border px-6 py-8">
            <p className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] uppercase tracking-[0.08em]">
              <span className="text-primary">React</span>
              <span aria-hidden="true" className="text-border">
                ·
              </span>
              <span className="text-muted-foreground">rendimiento</span>
            </p>

            <p className="mt-3 font-serif text-3xl font-normal leading-[1.1] tracking-[-0.015em] text-balance text-foreground">
              Una cabecera de ejemplo
            </p>

            <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
              Este bloque es la lámina real: tocá «Repetir» para volver a verlo entrar.
            </p>
          </div>
        </AnimationDemo>
      </Section>

      <Section
        number="02"
        heading="Los filetes de anterior y siguiente"
        className=".edge-link .edge-link--prev .edge-link--next"
        sentence="Dicen hacia dónde sigue el recorrido: el filete crece desde el lado del destino, no desde el centro."
      >
        <AnimationDemo endStateLabel="Mostrar estado">
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/"
              rel="prev"
              className="edge-link edge-link--prev group flex flex-col gap-2 border border-border p-5 transition-colors hover:border-primary/60 focus-visible:border-primary/60"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                Anterior
              </span>
              <span className="font-serif text-lg text-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary">
                Volver al índice
              </span>
            </Link>

            <Link
              href="/categorias"
              rel="next"
              className="edge-link edge-link--next group flex flex-col gap-2 border border-border p-5 transition-colors hover:border-primary/60 focus-visible:border-primary/60"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                Siguiente
              </span>
              <span className="font-serif text-lg text-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary">
                Explorar las categorías
              </span>
            </Link>
          </div>
        </AnimationDemo>
      </Section>

      <Section
        number="03"
        heading="La marca del filtro activo"
        className=".filter-ink"
        sentence="Dice qué filtro está aplicado: la marca de tinta se desliza hasta el activo en vez de aparecer de golpe."
      >
        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-border pb-4">
          {[
            { label: "React", active: true },
            { label: "Next.js", active: false },
            { label: "CSS", active: false },
          ].map(({ label, active }) => (
            <li key={label}>
              <Link
                href="/categorias"
                aria-current={active ? "page" : undefined}
                className={`filter-ink inline-block pb-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                  active ? "text-primary" : "text-muted-foreground hover:text-primary"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        number="04"
        heading="El subrayado que se dibuja"
        className=".link-ink"
        sentence="Dice que el texto es un enlace y que se puede seguir: el filete se dibuja de izquierda a derecha al pasar por encima."
      >
        <AnimationDemo endStateLabel="Mostrar estado">
          <p className="max-w-[66ch] leading-[1.75] text-foreground/90">
            Si esto te sirvió, el{" "}
            <a href="/rss.xml" className="link-ink text-primary">
              feed RSS
            </a>{" "}
            avisa cuando publico algo nuevo, y en{" "}
            <a
              href="https://github.com/car9313"
              target="_blank"
              rel="noopener noreferrer"
              className="link-ink text-primary"
            >
              GitHub
            </a>{" "}
            está el resto de lo que hago.
          </p>
        </AnimationDemo>
      </Section>
    </article>
  );
}
