'use client'

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

interface CategoryTabsProps {
    categories: string[];
}

export function CategoryTabs({
    categories
}: CategoryTabsProps) {
    const searchParams = useSearchParams();
    const categoryFromUrl = searchParams.get("category") || "Todos";
    const [activeCategory, setActiveCategory] = useState(categoryFromUrl);

    const createQueryString = (name: string, value: string) => {

        const params = new URLSearchParams(searchParams.toString());
        params.set(name, value);
        return params.toString();
    };

    return (
        <nav
            aria-label="Filtrar por categoría"
            className="mx-auto mb-12 w-full max-w-5xl px-6"
        >
            <ul className="flex flex-wrap gap-x-5 gap-y-2 border-b border-border pb-4">
                {categories.map((category) => {
                    const isActive = activeCategory === category;

                    return (
                        <li key={category}>
                            <Link
                                href={`categorias/?${createQueryString("category", category)}`}
                                aria-current={isActive ? "page" : undefined}
                                onClick={() => {
                                    setActiveCategory(category)
                                }}
                                className={
                                    `font-mono text-[11px] uppercase tracking-[0.08em] border-b-2 pb-1 transition-colors ${isActive
                                        ? "text-primary border-primary"
                                        : "text-muted-foreground border-transparent hover:text-primary"
                                    }`
                                }
                            >
                                {category}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
