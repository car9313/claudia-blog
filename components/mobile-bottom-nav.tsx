'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { House, LayoutGrid, User } from 'lucide-react'

const items = [
    { href: '/', label: 'Inicio', Icon: House },
    { href: '/categorias', label: 'Categorías', Icon: LayoutGrid },
    { href: '/sobre-mi', label: 'Sobre mí', Icon: User },
]

/** La misma regla que usa el navbar: `/` es exacta, el resto por prefijo. */
const isActive = (pathname: string, href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

/**
 * Navegación móvil: barra inferior fija, sin hamburguesa.
 *
 * Geometría tomada del portafolio de la autora: un único indicador absoluto que
 * viaja con `translateX` entre columnas, en lugar de un nodo por celda, y
 * `env(safe-area-inset-bottom)` para no chocar con el gesto de inicio de iOS.
 *
 * Lo que NO se trae del portafolio: su paleta violeta, el círculo con sombra y
 * `ring`, el `backdrop-blur` y la píldora redondeada. Acá la marca activa es
 * tinta: un filete de 2px sobre la celda activa y la etiqueta en `foreground`.
 * La separación con la página es un único filete de 1px, sin sombra.
 *
 * `z-40` deja el masthead (`z-50`) por encima: al hacer scroll, el header sticky
 * tapa la barra, no al revés. Debajo de `md` es la única navegación de secciones.
 */
export function MobileBottomNav() {
    const pathname = usePathname()
    const count = items.length
    const activeIndex = items.findIndex(({ href }) => isActive(pathname, href))

    return (
        <nav
            aria-label="Navegación móvil"
            className="fixed bottom-0 left-0 z-40 w-full border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
        >
            <div className="relative">
                {/* Indicador único: un filete de tinta que viaja entre celdas. */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 h-0.5 bg-foreground transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                    style={{
                        width: `${100 / count}%`,
                        transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
                        opacity: activeIndex >= 0 ? 1 : 0,
                    }}
                />

                <ul
                    className="grid h-14"
                    style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
                >
                    {items.map(({ href, label, Icon }) => {
                        const active = isActive(pathname, href)

                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-label={label}
                                    aria-current={active ? 'page' : undefined}
                                    className={`flex h-full flex-col items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 ${
                                        active
                                            ? 'text-foreground'
                                            : 'text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    <Icon className="size-5" aria-hidden="true" />
                                    <span className="font-mono text-[11px] uppercase leading-none tracking-[0.08em]">
                                        {label}
                                    </span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </div>
        </nav>
    )
}
