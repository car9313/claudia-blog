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
    /** Nombre de la serie a la que pertenece el post, si pertenece a alguna. */
    series?: string
    /** Posición dentro de la serie, desde 1. */
    seriesOrder?: number
}

/**
 * Proyección liviana para listados y búsqueda: nunca incluye `content`.
 */
export type PostSummary = Pick<
    Post,
    | "id"
    | "slug"
    | "title"
    | "excerpt"
    | "category"
    | "author"
    | "tags"
    | "readTime"
    | "date"
    | "dateRaw"
    | "image"
    | "series"
    | "seriesOrder"
>
