// lib/posts.types.ts
export interface Post {
    id: string
    slug: string
    title: string
    excerpt: string
    content: string
    category: string
    author: string
    tags: string[]
    readTime: string
    date: string
    dateRaw: string
    published: boolean
    image?: string
}

/**
 * Proyección liviana para listados y búsqueda: nunca incluye `content`.
 */
export type PostSummary = Pick<
    Post,
    "id" | "slug" | "title" | "excerpt" | "category" | "author" | "tags" | "readTime" | "date" | "dateRaw" | "image"
>
