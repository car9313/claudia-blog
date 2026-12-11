import { memo } from 'react'
import { Post } from "@/lib/posts.types"
import { PostIndex } from "./post-index"

/** How many cards one page of the animated grid shows. */
export const POSTS_PER_PAGE = 6

/**
 * Cards visible before the user asks for more. The animated grid renders the
 * whole collection on the server and collapses to this value after hydration.
 */
export function initialVisibleCount(totalPosts: number): number {
    return Math.min(POSTS_PER_PAGE, Math.max(totalPosts, 0))
}

/** Cards visible after appending the next page, clamped to the collection size. */
export function nextVisibleCount(currentCount: number, totalPosts: number): number {
    return Math.min(currentCount + POSTS_PER_PAGE, Math.max(totalPosts, 0))
}

export function hasMorePosts(currentCount: number, totalPosts: number): boolean {
    return currentCount < totalPosts
}

/**
 * Slice of the collection currently visible. Index based, so appending a page
 * can never repeat a post that is already rendered.
 */
export function visiblePosts<T>(posts: T[], visibleCount: number): T[] {
    return posts.slice(0, Math.max(visibleCount, 0))
}

interface PostsGridProps {
    posts: Post[]
}

const EmptyState = () => (
    <div className="py-16 text-center">
        <p className="text-lg text-muted-foreground">No hay artículos en esta categoría</p>
    </div>
)

const PostsGridComponent = ({ posts }: PostsGridProps) => {
    return (
        <div className="mx-auto w-full max-w-5xl px-6" style={{ contain: 'content' }}>
            {posts.length > 0 ? <PostIndex posts={posts} /> : <EmptyState />}
        </div>
    )
}

export const PostsGrid = memo(PostsGridComponent)
