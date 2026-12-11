import { categoryCoverStyle } from "@/lib/covers";

interface CategoryCoverProps {
  category: string;
  className?: string;
}

/**
 * Abstract cover for a post with no photo of its own.
 *
 * Decorative by design: it carries no text (the card already shows the title
 * and a category badge) and is hidden from assistive tech, so it never
 * competes with the real content.
 */
export function CategoryCover({ category, className = "" }: CategoryCoverProps) {
  const cover = categoryCoverStyle(category);

  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-52 overflow-hidden ${className}`}
      style={{ background: cover.background }}
    >
      <div
        className="absolute inset-0 transition-transform duration-500 group-hover:scale-110"
        style={{ backgroundImage: cover.pattern }}
      />
    </div>
  );
}
