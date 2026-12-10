"use server";

import type { PostSummary } from "@/lib/posts.types";
import { searchPosts } from "@/lib/posts.server";

/**
 * Devuelve solo los campos de listado: el cuerpo del post (`content`) nunca
 * viaja al cliente en una búsqueda.
 */
export async function searchPostsServer(query: string): Promise<PostSummary[]> {
  const q = (query ?? "").toString().trim();
  if (!q) return [];
  return await searchPosts(q);
}
