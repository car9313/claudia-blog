'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from "framer-motion"
import { Post } from "../lib/posts.types"
import { PostIndexRow } from './post-index'
import { Button } from './ui/button'
import { hasMorePosts, initialVisibleCount, nextVisibleCount, visiblePosts } from './posts-grid'


interface PostsGridAnimatedProps {
    posts: Post[]
    enableInfiniteScroll?: boolean
}

export function PostsGridAnimated({ posts, enableInfiniteScroll = false }: PostsGridAnimatedProps) {
    // The server renders the whole collection so crawlers and users without JS
    // see every post. The mount effect below collapses it to the first page, so
    // the first client render still matches the server HTML.
    const [visibleCount, setVisibleCount] = useState(posts.length)
    const observerTarget = useRef<HTMLDivElement>(null)
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        setVisibleCount(initialVisibleCount(posts.length))
    }, [posts])

    const totalPosts = posts.length
    const hasMore = hasMorePosts(visibleCount, totalPosts)

    const loadMore = () => {
        setVisibleCount((current) => nextVisibleCount(current, totalPosts))
    }

    // Intersection Observer para infinite scroll. The updater is pure and
    // index based, so the observer can stay mounted across page loads.
    useEffect(() => {
        const target = observerTarget.current
        if (!enableInfiniteScroll || !target) return

        const total = posts.length
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries[0].isIntersecting) return
                setVisibleCount((current) => nextVisibleCount(current, total))
            },
            { threshold: 0.1 }
        )

        observer.observe(target)

        return () => observer.disconnect()
    }, [enableInfiniteScroll, posts.length])

    return (
        <div className="mx-auto w-full max-w-5xl px-6">
            {/* No `AnimatePresence`: collapsing to the first page must not
                exit-animate the rows that only exist for the server HTML, or the
                whole list would flash on every load. */}
            <ol className="border-t border-border">
                {visiblePosts(posts, visibleCount).map((post, index) => (
                    <motion.li
                        key={post.slug}
                        className="border-b border-border"
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                        transition={
                            shouldReduceMotion
                                ? undefined
                                : { duration: 0.25, delay: index * 0.04, ease: "easeOut" }
                        }
                    >
                        <PostIndexRow post={post} number={index + 1} />
                    </motion.li>
                ))}
            </ol>

            {visibleCount === 0 && (
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0 }}
                    animate={shouldReduceMotion ? undefined : { opacity: 1 }}
                    className="py-16 text-center"
                >
                    <p className="text-lg text-muted-foreground">No hay artículos en esta categoría</p>
                </motion.div>
            )}

            {/* Announces the current page: the sentinel below is decorative only. */}
            <p aria-live="polite" className="sr-only">
                Mostrando {visibleCount} de {totalPosts} artículos
            </p>

            {/* Keyboard- and screen-reader-friendly alternative to the infinite scroll. */}
            {enableInfiniteScroll && hasMore && (
                <div className="flex justify-center pt-6">
                    <Button type="button" variant="outline" onClick={loadMore}>
                        Cargar más
                    </Button>
                </div>
            )}

            {/* Elemento centinela para infinite scroll */}
            {enableInfiniteScroll && (
                <div ref={observerTarget} className="flex justify-center py-8" aria-hidden="true">
                    {hasMore && (
                        <div className="inline-flex items-center gap-2">
                            <div className="h-2 w-2 animate-pulse rounded-full bg-border motion-reduce:animate-none"></div>
                            <div className="h-2 w-2 animate-pulse rounded-full bg-border motion-reduce:animate-none" style={{ animationDelay: '0.2s' }}></div>
                            <div className="h-2 w-2 animate-pulse rounded-full bg-border motion-reduce:animate-none" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
