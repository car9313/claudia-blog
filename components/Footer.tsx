import Link from "next/link"
import { Github, Rss } from "lucide-react"

const sectionLinks = [
  { href: "/", label: "Inicio" },
  { href: "/categorias", label: "Categorías" },
  { href: "/sobre-mi", label: "Sobre mí" },
]

// Solo se publican perfiles reales: un enlace a la home de una plataforma
// manda al lector fuera del blog sin darle nada.
const followLinks = [
  { href: "https://github.com/car9313", label: "GitHub", Icon: Github, external: true },
  { href: "/rss.xml", label: "RSS", Icon: Rss, external: false },
]

export function Footer() {
  // The colophon is printed once per render: read the clock here, not per column.
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t-2 border-foreground bg-background">
      {/* Debajo de `md` la última línea queda por encima de la barra inferior:
          el `pb` reserva su alto (h-14) más el gesto de inicio de iOS. */}
      <div className="mx-auto w-full max-w-5xl px-6 pt-10 pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.3fr_1fr_1fr] md:gap-0 md:divide-x md:divide-border">
          <div className="md:pr-8">
            <Link
              href="/"
              className="font-serif text-2xl font-normal tracking-[-0.015em] text-foreground transition-colors hover:text-primary"
            >
              DevBlog
            </Link>
            <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              © {year}
            </p>
          </div>

          <div className="md:px-8">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              Secciones
            </h2>
            <nav aria-label="Secciones" className="mt-3 flex flex-col items-start gap-2">
              {sectionLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="md:px-8">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
              Seguir
            </h2>
            <nav aria-label="Seguir" className="mt-3 flex flex-col items-start gap-2">
              {followLinks.map(({ href, label, Icon, external }) => (
                <a
                  key={href}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-label={label}
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <p className="mt-8 border-t border-border pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
          Hecho con Next.js y Markdown
        </p>
      </div>
    </footer>
  )
}
