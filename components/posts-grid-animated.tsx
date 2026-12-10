'use client'
import { useEffect, useRef, useState } from 'react'
import { motion } from "framer-motion"
import { Post } from "../lib/posts.types"
import { PostCard } from './post-card'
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
        <div className="w-full max-w-5xl mx-auto px-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 md:gap-8 auto-rows-fr">
                {/* No `AnimatePresence`: collapsing to the first page must not
                    exit-animate the cards that only exist for the server HTML, or the
                    whole list would flash for 200ms on every load. */}
                {visiblePosts(posts, visibleCount).map((post, index) => (
                    <motion.div
                        key={`${post.slug}`}
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            transition: {
                                duration: 0.4,
                                delay: index * 0.1,
                                ease: "easeOut",
                            },
                        }}
                        layout
                        className="w-full max-w-sm mx-auto"
                    >
                        <PostCard key={post.slug} post={post} />
                    </motion.div>
                ))}
            </div>

            {visibleCount === 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
                    <p className="text-slate-500 dark:text-slate-400 text-lg">No hay artículos en esta categoría</p>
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
                            <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 animate-pulse motion-reduce:animate-none"></div>
                            <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 animate-pulse motion-reduce:animate-none" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 animate-pulse motion-reduce:animate-none" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
