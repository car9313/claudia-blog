import { memo } from 'react'
import Link from 'next/link'

import type { PostSummary } from '@/lib/posts.types'

interface PostIndexRowProps {
    post: PostSummary
    /** Número de la entrada en el índice completo, empezando en 1. */
    number: number
}

/**
 * Una fila del índice: número, título, categoría y fecha.
 *
 * Sin imagen, sin insignia, sin sombra: la separación la hacen el filete de 1px
 * del `<li>` y la tipografía. En mobile el número queda al costado del título y
 * categoría, fecha y tiempo de lectura bajan a la segunda columna; desde `md`
 * forman una grilla con las columnas de la lámina.
 */
export const PostIndexRow = ({ post, number }: PostIndexRowProps) => (
    <Link
        href={`/blog/${post.slug}`}
        className="index-row group grid grid-cols-[2.5rem_1fr] gap-x-6 gap-y-1 py-5 md:grid-cols-[3rem_1fr_9rem_7rem] md:items-baseline"
    >
        <span
            aria-hidden="true"
            className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground"
        >
            {String(number).padStart(2, '0')}
        </span>
        <span className="flex flex-col gap-1">
            <span className="font-serif text-xl leading-snug tracking-[-0.01em] text-foreground group-hover:text-primary group-hover:underline group-hover:underline-offset-4 group-focus-visible:text-primary group-focus-visible:underline group-focus-visible:underline-offset-4 md:text-2xl">
                {post.title}
            </span>
            {post.series && (
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                    Serie · {post.series}
                </span>
            )}
        </span>
        <span className="col-start-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground md:col-start-auto md:text-right">
            {post.category}
        </span>
        <span className="col-start-2 font-mono text-[11px] text-muted-foreground md:col-start-auto md:text-right">
            <time dateTime={post.dateRaw ?? post.date}>{post.date}</time>
            <span aria-hidden="true"> · </span>
            {post.readTime}
            {/* La flecha dice que la fila entera es una puerta; es decorativa
                porque el enlace ya es la fila. */}
            <span aria-hidden="true" className="index-row-arrow">
                →
            </span>
        </span>
    </Link>
)

interface PostIndexProps {
    posts: PostSummary[]
    /** Número de la primera fila menos uno, para encadenar páginas. */
    startIndex?: number
}

const PostIndexComponent = ({ posts, startIndex = 0 }: PostIndexProps) => (
    <ol className="border-t border-border">
        {posts.map((post, index) => (
            <li key={post.slug} className="border-b border-border">
                <PostIndexRow post={post} number={startIndex + index + 1} />
            </li>
        ))}
    </ol>
)

export const PostIndex = memo(PostIndexComponent)
