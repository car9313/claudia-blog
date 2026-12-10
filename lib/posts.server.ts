// lib/posts.server.ts
import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";
import type { Post } from "./posts.types";
import { categories } from "@/data/categories";
import { unstable_cache } from "next/cache";
import { parseFrontmatter } from "./frontmatter";

const postsDirectory = path.join(process.cwd(), "content", "posts");

/**
 * Lectura de un post desde el FS
 */
async function parsePostFromFile(fileName: string): Promise<Post> {
  const fullPath = path.join(postsDirectory, fileName);
  const fileContents = await fs.readFile(fullPath, "utf8");
  return parsePostFile(fileName, fileContents);
}

/**
 * Parseo puro: nombre de archivo + contenido crudo -> Post.
 * Exportado para poder testearlo sin tocar el filesystem.
 */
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
    readTime: frontmatter.readTime ?? "5 min",
    date: formatted,
    dateRaw: frontmatter.date,
    published: frontmatter.published !== false,
    image: frontmatter.image,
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
 */
export function sortByDateDesc(posts: Post[]): Post[] {
  return [...posts].sort(
    (a, b) => new Date(b.dateRaw).getTime() - new Date(a.dateRaw).getTime(),
  );
}

/**
 * Fuente de verdad cacheada (Next cache)
 */
export const getAllPostsCached = unstable_cache(async (): Promise<Post[]> => {
  const posts = (await readAllPostsFromFS()).filter((p) => p.published);
  return sortByDateDesc(posts);
}, ["all-posts"]);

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
 * Búsqueda sobre posts ya cargados
 */
export function searchPostsFromAll(allPosts: Post[], search: string): Post[] {
  const q = (search ?? "").toString().trim();
  if (!q) return [];
  const lower = q.toLowerCase();
  return allPosts.filter(
    (p) =>
      p.title.toLowerCase().includes(lower) ||
      p.excerpt.toLowerCase().includes(lower) ||
      p.tags.some((tag) => tag.toLowerCase().includes(lower)),
  );
}

export async function searchPosts(search: string): Promise<Post[]> {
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
