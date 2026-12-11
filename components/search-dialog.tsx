'use client'

import { useState, useRef, useCallback, startTransition, useEffect } from 'react'
import { Search, X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PostSummary } from '@/lib/posts.types'
import Link from 'next/link'
import { useDebounce } from '@/hooks/use-debounce'
import { searchPostsServer } from '@/lib/actions/searchPosts'
import { Input } from './ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'

export function SearchDialog() {
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<PostSummary[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)
    const debouncedQuery = useDebounce(query, 500)
    const lastReqRef = useRef<number>(0)

    const performSearch = useCallback((searchQuery: string) => {
        const trimmed = searchQuery.trim()
        if (!trimmed) {
            startTransition(() => {
                setResults([])
                setHasSearched(false)
                setIsLoading(false)
            })
            lastReqRef.current = 0
            return
        }

        startTransition(() => {
            setIsLoading(true)
            setHasSearched(true)
        })

        const reqId = Date.now()
        lastReqRef.current = reqId

        searchPostsServer(trimmed)
            .then((data) => {
                if (lastReqRef.current !== reqId) return
                startTransition(() => {
                    setResults(data ?? [])
                })
            })
            .catch(() => {
                if (lastReqRef.current !== reqId) return
                startTransition(() => {
                    setResults([])
                })
            })
            .finally(() => {
                if (lastReqRef.current !== reqId) return
                startTransition(() => {
                    setIsLoading(false)
                })
            })
    }, [])

    useEffect(() => {
        if (!debouncedQuery || debouncedQuery.length === 0) {
            startTransition(() => {
                setResults([])
                setHasSearched(false)
                setIsLoading(false)
            })
            lastReqRef.current = 0
            return
        }
        performSearch(debouncedQuery)
    }, [debouncedQuery, performSearch])

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen)
        if (!newOpen) {
            setQuery('')
            startTransition(() => {
                setResults([])
                setHasSearched(false)
            })
            lastReqRef.current = 0
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange} >
            <DialogTrigger asChild>
                <Button variant="link" size="icon" className="hover:text-accent">
                    <Search className="h-4 w-4" />
                    <span className="sr-only">Buscar posts</span>
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle>Buscar Posts</DialogTitle>
                </DialogHeader>

                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <label htmlFor="post-search-input" className="sr-only">Buscar posts</label>
                    <Input
                        id="post-search-input"
                        placeholder="Buscar posts..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-10 pr-10"
                        autoFocus
                    />
                    {query && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8"
                            onClick={() => setQuery('')}
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">Borrar búsqueda</span>
                        </Button>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto mt-4 px-3">
                    {isLoading && (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin text-primary" />
                            <span className="ml-2 text-muted-foreground">Buscando...</span>
                        </div>
                    )}

                    {!isLoading && hasSearched && results.length === 0 && (
                        <div className="text-center py-8">
                            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">No se encontraron posts para &quot;{query}&quot;</p>
                            <p className="text-sm text-muted-foreground mt-2">Probá con otra palabra</p>
                        </div>
                    )}

                    {!isLoading && !hasSearched && (
                        <div className="text-center py-8">
                            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">Empezá a escribir para buscar posts</p>
                        </div>
                    )}

                    {results.length > 0 && (
                        <ul className="border-t border-border">
                            {results.map((post) => (
                                <li key={post.slug} className="border-b border-border">
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        onClick={() => setOpen(false)}
                                        className="group block py-4"
                                    >
                                        <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                                            <span className="font-serif text-lg text-foreground group-hover:text-primary group-hover:underline group-hover:underline-offset-4 group-focus-visible:text-primary group-focus-visible:underline group-focus-visible:underline-offset-4">
                                                {post.title}
                                            </span>
                                            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                                                {post.category}
                                                <span aria-hidden="true"> · </span>
                                                <time dateTime={post.dateRaw ?? post.date}>{post.date}</time>
                                            </span>
                                        </span>
                                        <span className="mt-1 block text-sm text-muted-foreground line-clamp-2 text-pretty">
                                            {post.excerpt}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
