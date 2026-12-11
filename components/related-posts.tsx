import Link from "next/link"

import { Post } from "@/lib/posts.types"

interface RelatedPostsProps {
    posts: Post[]
}

/**
 * Posts relacionados como filas de filete, igual que el índice: título en
 * serif, categoría y fecha en mono. Sin tarjeta, sin sombra, sin acento de
 * color; el hover sólo subraya el título.
 */
export function RelatedPosts({ posts }: RelatedPostsProps) {
    if (posts.length === 0) {
        return null
    }

    return (
        <>
            <h2 className="mb-6 font-serif text-2xl font-normal tracking-[-0.01em] text-balance text-foreground">
                Posts Relacionados
            </h2>
            <ul className="border-t border-border">
                {posts.map((post) => (
                    <li key={post.slug} className="border-b border-border">
                        <Link
                            href={`/blog/${post.slug}`}
                            className="group grid grid-cols-1 gap-x-6 gap-y-1 py-5 md:grid-cols-[1fr_9rem_7rem] md:items-baseline"
                        >
                            <span className="font-serif text-lg text-foreground group-hover:text-primary group-hover:underline group-hover:underline-offset-4 group-focus-visible:text-primary group-focus-visible:underline group-focus-visible:underline-offset-4">
                                {post.title}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground md:text-right">
                                {post.category}
                            </span>
                            <span className="font-mono text-[11px] text-muted-foreground md:text-right">
                                <time dateTime={post.dateRaw ?? post.date}>{post.date}</time>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    )
}
