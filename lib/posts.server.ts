// lib/posts.server.ts
import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";
import type { Post, PostSummary } from "./posts.types";
import { categories } from "@/data/categories";
import { revalidateTag, unstable_cache } from "next/cache";
import { parseFrontmatter, PostValidationError } from "./frontmatter";

const postsDirectory = path.join(process.cwd(), "content", "posts");
const publicDirectory = path.join(process.cwd(), "public");

/**
 * Lectura de un post desde el FS
 */
async function parsePostFromFile(fileName: string): Promise<Post> {
  const fullPath = path.join(postsDirectory, fileName);
  const fileContents = await fs.readFile(fullPath, "utf8");
  const post = parsePostFile(fileName, fileContents);

  await assertCoverExists(fileName, post.image);

  return post;
}

/**
 * Un `image:` local tiene que existir en `public/`. Sin esto, un typo en el
 * frontmatter deja una tarjeta rota en producción sin que nadie se entere.
 * Las URLs externas y el placeholder se saltan la comprobación.
 */
export async function assertCoverExists(
  fileName: string,
  image: string | undefined,
  publicDir: string = publicDirectory,
): Promise<void> {
  if (!image || /^https?:\/\//i.test(image) || image.startsWith("/placeholder")) {
    return;
  }

  const relativePath = image.replace(/^\//, "").split("?")[0];

  try {
    await fs.access(path.join(publicDir, relativePath));
  } catch {
    throw new PostValidationError(fileName, [
      `image points to a file that does not exist in public/: ${image}`,
    ]);
  }
}

/**
 * Parseo puro: nombre de archivo + contenido crudo -> Post.
 * Exportado para poder testearlo sin tocar el filesystem.
 */
const WORDS_PER_MINUTE = 200;

/**
 * Estimación de lectura a partir del cuerpo. Se usa cuando el frontmatter no
 * declara `readTime`, para no mostrar un "5 min" fijo que no dice nada.
 */
export function computeReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / WORDS_PER_MINUTE));

  return `${minutes} min`;
}

export function parsePostFile(fileName: string, fileContents: string): Post {
  const slug = fileName.replace(/\.md$/, "");
  const { data, content } = matter(fileContents);
  const frontmatter = parseFrontmatter(fileName, data);

  const [y, m, d] = frontmatter.date.split("-");
  const formatted = `${d}/${m}/${y}`;

  return {
    id: slug,
    slug,
    title: frontmatter.title,
    excerpt: frontmatter.excerpt,
    content: content || "",
    category: frontmatter.category,
    author: frontmatter.author,
    tags: frontmatter.tags,
    readTime: frontmatter.readTime ?? computeReadTime(content),
    date: formatted,
    dateRaw: frontmatter.date,
    published: frontmatter.published !== false,
    image: frontmatter.image,
    series: frontmatter.series,
    seriesOrder: frontmatter.seriesOrder,
  };
}

/**
 * Leer todos los posts desde FS.
 * Un post inválido falla el build en vez de desaparecer silenciosamente.
 */
async function readAllPostsFromFS(): Promise<Post[]> {
  const filenames = await fs.readdir(postsDirectory);
  const markdownFiles = filenames.filter((f) => f.endsWith(".md"));

  return Promise.all(markdownFiles.map((fileName) => parsePostFromFile(fileName)));
}

/**
 * Orden por fecha descendente (más reciente primero)
 */export function sortByDateDesc(posts: Post[]): Post[] {
  return [...posts].sort(
    (a, b) => new Date(b.dateRaw).getTime() - new Date(a.dateRaw).getTime(),
  );
}

/**
 * Fuente de verdad cacheada (Next cache).
 * Con tags + revalidate la entrada se puede invalidar sin esperar un deploy.
 */
export const POSTS_CACHE_TAG = "posts";

export const getAllPostsCached = unstable_cache(
  async (): Promise<Post[]> => {
    const posts = (await readAllPostsFromFS()).filter((p) => p.published);
    return sortByDateDesc(posts);
  },
  ["all-posts"],
  { tags: [POSTS_CACHE_TAG], revalidate: 60 },
);

/**
 * Invalida la lista de posts. Llamar después de tocar content/posts/
 * (script de dev, CMS o un futuro endpoint de publicación).
 */
export function revalidatePosts(): void {
  revalidateTag(POSTS_CACHE_TAG, "max");
}

/**
 * Helpers puros sobre array de posts ya cargado
 */
export function findPostInAll(allPosts: Post[], slug: string): Post | null {
  return allPosts.find((p) => p.slug === slug) ?? null;
}

export function getPrevNextFromAll(allPosts: Post[], slug: string) {
  const idx = allPosts.findIndex((p) => p.slug === slug);
  return {
    prevPost: idx + 1 < allPosts.length ? allPosts[idx + 1] : null,
    nextPost: idx > 0 ? allPosts[idx - 1] : null,
  };
}

export function getRelatedPostsFromAll(
  allPosts: Post[],
  currentPost: Post,
  limit = 3,
): Post[] {
  const other = allPosts.filter((p) => p.slug !== currentPost.slug);
  const scored = other.map((p) => {
    const sharedTags = p.tags.filter((t) =>
      currentPost.tags.includes(t),
    ).length;
    return {
      p,
      score: sharedTags + (p.category === currentPost.category ? 1 : 0),
    };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .filter((s) => s.score > 0)
    .slice(0, limit)
    .map((s) => s.p);
}

/**
 * Funciones async públicas
 */
export async function getPrevNextPost(slug: string) {
  const all = await getAllPostsCached();
  return getPrevNextFromAll(all, slug);
}

export async function getRelatedPosts(currentPost: Post, limit = 3) {
  const all = await getAllPostsCached();
  return getRelatedPostsFromAll(all, currentPost, limit);
}

export async function getRecentPosts(limit = 3) {
  const posts = await getAllPostsCached();
  return posts.slice(0, limit);
}

/**
 * Categorías (estáticas)
 */
export function getAllCategories(): string[] {
  return ["Todos", ...new Set(categories.map((c) => c.name))];
}

/**
 * Proyección sin `content`: lo que sale del servidor nunca lleva el cuerpo
 * completo de un post.
 */
function toSummary(post: Post): PostSummary {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    author: post.author,
    tags: post.tags,
    readTime: post.readTime,
    date: post.date,
    dateRaw: post.dateRaw,
    image: post.image,
    series: post.series,
    seriesOrder: post.seriesOrder,
  };
}

/**
 * Serie a la que pertenece un post y cómo navegar dentro de ella.
 */
export interface SeriesInfo {
  name: string;
  /** Posición del post actual, desde 1. */
  position: number;
  total: number;
  prev: PostSummary | null;
  next: PostSummary | null;
}

/**
 * Partes de una serie, en orden de lectura (`seriesOrder`), no por fecha: el
 * orden en que se escribieron no siempre es el orden en que se leen.
 */
export function getSeriesPostsFromAll(allPosts: Post[], series: string): Post[] {
  return allPosts
    .filter((post) => post.series === series)
    .sort(
      (a, b) =>
        (a.seriesOrder ?? 0) - (b.seriesOrder ?? 0) ||
        new Date(a.dateRaw).getTime() - new Date(b.dateRaw).getTime(),
    );
}

/**
 * `null` cuando el post no declara serie: en ese caso el artículo usa la
 * navegación global de anterior/siguiente, como siempre.
 */
export function getSeriesInfoFromAll(
  allPosts: Post[],
  slug: string,
): SeriesInfo | null {
  const current = findPostInAll(allPosts, slug);
  if (!current?.series) return null;

  const parts = getSeriesPostsFromAll(allPosts, current.series);
  const index = parts.findIndex((post) => post.slug === slug);
  if (index < 0) return null;

  return {
    name: current.series,
    position: index + 1,
    total: parts.length,
    prev: index > 0 ? toSummary(parts[index - 1]) : null,
    next: index < parts.length - 1 ? toSummary(parts[index + 1]) : null,
  };
}

export async function getSeriesInfo(slug: string): Promise<SeriesInfo | null> {
  return getSeriesInfoFromAll(await getAllPostsCached(), slug);
}

/**
 * Búsqueda sobre posts ya cargados
 */
export function searchPostsFromAll(
  allPosts: Post[],
  search: string,
): PostSummary[] {
  const q = (search ?? "").toString().trim();
  if (!q) return [];
  const lower = q.toLowerCase();
  return allPosts
    .filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        p.excerpt.toLowerCase().includes(lower) ||
        p.tags.some((tag) => tag.toLowerCase().includes(lower)),
    )
    .map(toSummary);
}

export async function searchPosts(search: string): Promise<PostSummary[]> {
  const all = await getAllPostsCached();
  return searchPostsFromAll(all, search);
}

/**
 * Posts por categoría
 */
export function getPostsByCategoryFromAll(
  allPosts: Post[],
  category: string,
): Post[] {
  if (!category || category === "Todos") return allPosts;
  return allPosts.filter((p) => p.category === category);
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const allPosts = await getAllPostsCached();
  return getPostsByCategoryFromAll(allPosts, category);
}
