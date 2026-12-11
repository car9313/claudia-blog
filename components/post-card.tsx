import { memo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Calendar } from 'lucide-react'
import { Badge } from './ui/badge'
import { Post } from '@/lib/posts.types'
import { hasRealCover } from '@/lib/site'
import { CategoryCover } from './category-cover'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'


interface PostCardProps {
    post: Post
}

const CARD_IMAGE_SIZES = '(max-width: 640px) calc(100vw - 2rem), (max-width: 1024px) 50vw, 384px'

const PostCardComponent = ({ post }: PostCardProps) => {
    return (
        <Link href={`/blog/${post.slug}`} className="group block h-full">
            <Card className="h-full overflow-hidden shadow-none transition-colors hover:border-primary/60">
                <div className="overflow-hidden">
                    {hasRealCover(post) ? (
                        <Image
                            src={post.image}
                            alt={post.title}
                            width={800}
                            height={400}
                            sizes={CARD_IMAGE_SIZES}
                            className="h-52 w-full object-cover"
                        />
                    ) : (
                        <CategoryCover category={post.category} />
                    )}
                </div>
                <CardHeader className="p-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <time dateTime={post.dateRaw ?? post.date}>{post.date}</time>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime} de lectura</span>
                    </div>
                    <CardTitle className="font-serif group-hover:text-primary transition-colors text-balance leading-tight line-clamp-2">
                        {post.title}
                    </CardTitle>
                    <CardDescription className="text-pretty line-clamp-3">{post.excerpt}</CardDescription>
                </CardHeader>
                <CardContent className="p-3">
                    <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                            {post.category}
                        </Badge>
                        {post.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="outline" className="border-accent/30 text-accent hover:bg-accent/10">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-primary font-medium">
                        <span>Leer más</span>
                        <ArrowRight className="h-4 w-4" />
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}

export const PostCard = memo(PostCardComponent, (prevProps, nextProps) => {
    return prevProps.post.slug === nextProps.post.slug
})
