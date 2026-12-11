// app/blog/[slug]/page.tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  getAllPostsCached,
  getPrevNextPost,
  getRelatedPosts,
  getSeriesInfo,
} from "@/lib/posts.server";
import { processMarkdownToReact } from "@/lib/markdown";
import {
  buildBlogPostingJsonLd,
  postSocialImage,
  serializeJsonLd,
  site,
} from "@/lib/site";
import { RelatedPosts } from "@/components/related-posts";
import { Calendar, User, Clock, ArrowLeft, ArrowRight, Layers } from "lucide-react";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getAllPostsCached();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const all = await getAllPostsCached();
  const post = all.find((p) => p.slug === slug);
  if (!post) return { title: "Post no encontrado" };

  const url = `/blog/${post.slug}`;
  const image = postSocialImage(post);

  return {
    // The layout's title template appends the site name.
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      siteName: site.name,
      locale: site.locale,
      publishedTime: post.dateRaw,
      modifiedTime: post.dateRaw,
      authors: [post.author],
      tags: post.tags,
      images: [{ url: image, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const all = await getAllPostsCached();
  const post = all.find((p) => p.slug === slug);

  if (!post) notFound();

  const readingTime = Math.ceil(post.content.split(/\s+/).length / 200);

  // `<` is escaped so a post title can never close the script tag.
  const jsonLd = serializeJsonLd(buildBlogPostingJsonLd(post));

  const [prevNext, relatedPosts, seriesInfo, content] = await Promise.all([
    getPrevNextPost(post.slug),
    getRelatedPosts(post),
    getSeriesInfo(post.slug),
    processMarkdownToReact(post.content),
  ]);

  const { prevPost, nextPost } = prevNext;

  // Dentro de una serie manda la serie: el anterior/siguiente global salta a
  // otro tema y corta la lectura en el medio.
  const navPrev = seriesInfo ? seriesInfo.prev : prevPost;
  const navNext = seriesInfo ? seriesInfo.next : nextPost;

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <article>
        <header className="plate mb-12 space-y-6">
          <p className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] uppercase tracking-[0.08em]">
            <span className="text-primary">{post.category}</span>
            {post.tags.map((tag) => (
              <span key={tag} className="flex items-baseline gap-x-2">
                <span aria-hidden="true" className="text-border">
                  ·
                </span>
                <span className="text-muted-foreground">{tag}</span>
              </span>
            ))}
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal leading-[1.08] tracking-[-0.015em] text-balance text-foreground">
            {post.title}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground text-pretty leading-relaxed">
            {post.excerpt}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            {post.author && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {post.author}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <time dateTime={post.dateRaw ?? post.date}>
                {new Date(post.dateRaw ?? post.date).toLocaleDateString(
                  "es-ES",
                  {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  },
                )}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {readingTime} min de lectura
            </span>
            {seriesInfo && (
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {seriesInfo.name} · Parte {seriesInfo.position} de {seriesInfo.total}
              </span>
            )}
          </div>
        </header>

        {post.image && (
          <div className="mt-12 mb-12 w-full rounded-none border border-border shadow-none">
            <Image
              src={post.image}
              alt={post.title}
              width={1200}
              height={630}
            />
          </div>
        )}

        <div className="prose w-full mb-20">{content}</div>

        {/* Previous / Next */}
        <nav
          aria-label={seriesInfo ? `Serie ${seriesInfo.name}` : "Otros artículos"}
          className="mt-16 mb-8 grid gap-4 sm:grid-cols-2"
        >
          {navPrev ? (
            <Link
              href={`/blog/${navPrev.slug}`}
              rel="prev"
              className="edge-link edge-link--prev group flex flex-col gap-2 border border-border p-5 transition-colors hover:border-primary/60 focus-visible:border-primary/60"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                <ArrowLeft
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                {seriesInfo && seriesInfo.position > 1
                  ? `Parte ${seriesInfo.position - 1} de ${seriesInfo.total}`
                  : "Anterior"}
              </span>
              <span className="font-serif text-lg text-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary">
                {navPrev.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {navNext ? (
            <Link
              href={`/blog/${navNext.slug}`}
              rel="next"
              className="edge-link edge-link--next group flex flex-col gap-2 border border-border p-5 transition-colors hover:border-primary/60 focus-visible:border-primary/60"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                {seriesInfo && seriesInfo.position < seriesInfo.total
                  ? `Parte ${seriesInfo.position + 1} de ${seriesInfo.total}`
                  : "Siguiente"}
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              </span>
              <span className="font-serif text-lg text-foreground transition-colors group-hover:text-primary group-focus-visible:text-primary">
                {navNext.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </nav>

        {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}

        {/* Puerta de regreso: el lector que llegó al final es el único que
            quiere más. Sin popup, sin newsletter, sin contador. */}
        <aside className="mt-16 border-t-2 border-foreground pt-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
            Seguir
          </p>
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-foreground/90">
            Si esto te sirvió, el{" "}
            <a href="/rss.xml" className="link-ink text-primary">
              feed RSS
            </a>{" "}
            te avisa cuando publico algo nuevo. Y en{" "}
            <a
              href="https://github.com/car9313"
              target="_blank"
              rel="noopener noreferrer"
              className="link-ink text-primary"
            >
              GitHub
            </a>{" "}
            está el resto de lo que hago.
          </p>
        </aside>
      </article>
    </div>
  );
}
