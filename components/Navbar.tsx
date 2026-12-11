'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from 'next/dynamic'
import { ThemeToggle } from "./theme-toggle";
import { MobileBottomNav } from "./mobile-bottom-nav";

const SearchDialog = dynamic(() => import('./search-dialog').then(mod => ({ default: mod.SearchDialog })), {
    ssr: false,
    loading: () => <span className="w-9 h-9" />
})

const navLinks = [
    { href: '/', label: 'Inicio' },
    { href: '/categorias', label: 'Categorías' },
    { href: '/sobre-mi', label: 'Sobre mí' },
]

export default function Navbar() {
    const pathname = usePathname()

    const isActive = (href: string) => {
        if (href === '/') {
            return pathname === '/'
        }
        return pathname.startsWith(href)
    }

    return (
        <>
            <header className="masthead sticky top-0 z-50 w-full border-t-2 border-foreground bg-background">
                <div className="mx-auto w-full max-w-5xl px-6">
                    <div className="flex items-end justify-between gap-6 pt-6 pb-4">
                        <Link href="/" className="group block">
                            <span className="block font-serif text-[1.875rem] font-normal leading-none tracking-[-0.015em] text-foreground transition-colors group-hover:text-primary">
                                DevBlog
                            </span>
                            <span className="mt-2 hidden font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground sm:block">
                                Programación moderna
                            </span>
                        </Link>

                        <nav className="flex items-center gap-6 pb-0.5" aria-label="Navegación principal">
                            {navLinks.map(({ href, label }) => {
                                const active = isActive(href)

                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`hidden border-b-2 pb-1 text-[13px] uppercase tracking-[0.08em] transition-colors md:inline ${
                                            active
                                                ? 'border-primary text-primary'
                                                : 'border-transparent text-muted-foreground hover:text-primary'
                                        }`}
                                    >
                                        {label}
                                    </Link>
                                )
                            })}

                            <a
                                href="/rss.xml"
                                aria-label="RSS"
                                className="hidden border-b-2 border-transparent pb-1 text-[13px] uppercase tracking-[0.08em] text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:inline"
                            >
                                RSS
                            </a>

                            <SearchDialog />
                            <ThemeToggle />
                        </nav>
                    </div>
                </div>
            </header>

            {/* Debajo de `md` no hay enlaces en el masthead: la navegación de
                secciones vive en la barra inferior. */}
            <MobileBottomNav />
        </>
    )
}
