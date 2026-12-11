import { z } from "zod";
import { categoryNames } from "@/data/categories";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealCalendarDate(iso: string): boolean {
  const [year, month, day] = iso.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

/**
 * Acepta tanto un string (frontmatter entrecomillado) como un Date (YAML sin
 * comillas resuelve `date: 2026-01-08` a Date) y normaliza a YYYY-MM-DD.
 */
const isoDate = z
  .union([z.string(), z.date()])
  .transform((value) => {
    if (value instanceof Date) {
      return Number.isNaN(value.getTime())
        ? ""
        : value.toISOString().slice(0, 10);
    }

    return value.trim();
  })
  .refine((iso) => ISO_DATE.test(iso), {
    message: "must be formatted as YYYY-MM-DD",
  })
  .refine((iso) => isRealCalendarDate(iso), {
    message: "must be a real calendar date",
  });

export const frontmatterSchema = z.object({
  title: z.string().trim().min(1, "is required"),
  excerpt: z.string().trim().min(1, "is required"),
  date: isoDate,
  category: z.enum(categoryNames),
  author: z.string().trim().min(1, "is required"),
  tags: z.array(z.string().trim().min(1)).min(1, "must list at least one tag"),
  image: z.string().trim().min(1).optional(),
  readTime: z.string().trim().min(1).optional(),
  published: z.boolean().optional(),
  series: z.string().trim().min(1, "must not be blank").optional(),
  seriesOrder: z.number().int().positive("must be a positive integer").optional(),
});

export type PostFrontmatter = z.infer<typeof frontmatterSchema>;

export class PostValidationError extends Error {
  readonly fileName: string;
  readonly issues: string[];

  constructor(fileName: string, issues: string[]) {
    super(`Invalid frontmatter in ${fileName}: ${issues.join("; ")}`);
    this.name = "PostValidationError";
    this.fileName = fileName;
    this.issues = issues;
  }
}

/**
 * Valida el frontmatter de un post. Falla con el nombre del archivo y los
 * campos inválidos en vez de inventar valores por defecto.
 */
export function parseFrontmatter(
  fileName: string,
  data: unknown,
): PostFrontmatter {
  const result = frontmatterSchema.safeParse(data);

  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join(".") || "frontmatter"} ${issue.message}`,
    );
    throw new PostValidationError(fileName, issues);
  }

  return result.data;
}
