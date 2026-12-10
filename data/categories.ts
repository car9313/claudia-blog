import { Category } from "@/lib/category.types";

/**
 * Taxonomía cerrada: es la única fuente válida para `category` en el
 * frontmatter de un post. Agregar un nombre acá es lo que habilita una
 * categoría nueva; cualquier otro valor rompe el build.
 */
export const categoryNames = [
  "Performance",
  "React",
  "JavaScript",
  "TypeScript",
  "Next.js",
  "Tutorial",
] as const;

export type CategoryName = (typeof categoryNames)[number];

export const categories: Category[] = categoryNames.map((name, index) => ({
  id: index + 1,
  name,
}));
