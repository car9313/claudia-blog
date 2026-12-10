/**
 * Deterministic abstract covers, one visual recipe per category.
 *
 * These exist so a post without a real photo never falls back to a shared
 * placeholder asset or an invented stock photo: the card gets a geometric
 * band that stands on its own. Colors are oklch so they follow the project's
 * color system, and nothing here is random — the same category always renders
 * the same cover, on the server and after hydration.
 */

export interface CategoryCoverStyle {
  /** Full CSS background shorthand for the band. */
  background: string;
  /** Tiling overlay drawn on top of the band. */
  pattern: string;
}

const HUE_BY_CATEGORY: Record<string, number> = {
  Performance: 25,
  React: 220,
  JavaScript: 95,
  TypeScript: 265,
  "Next.js": 300,
  Tutorial: 155,
};

const PATTERN_BY_CATEGORY: Record<string, string> = {
  Performance:
    "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.10) 0 2px, transparent 2px 14px)",
  React:
    "radial-gradient(circle at 50% 50%, rgb(255 255 255 / 0.14) 0 18px, transparent 18px 46px)",
  JavaScript: "radial-gradient(rgb(255 255 255 / 0.18) 1.5px, transparent 1.5px)",
  TypeScript:
    "repeating-linear-gradient(135deg, rgb(255 255 255 / 0.10) 0 1.5px, transparent 1.5px 12px)",
  "Next.js":
    "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.12) 0 1px, transparent 1px 18px)",
  Tutorial:
    "repeating-radial-gradient(circle at 30% 120%, rgb(255 255 255 / 0.10) 0 3px, transparent 3px 22px)",
};

const DEFAULT_HUE = 200;
const DEFAULT_PATTERN =
  "repeating-linear-gradient(45deg, rgb(255 255 255 / 0.08) 0 2px, transparent 2px 16px)";

/**
 * Cover recipe for a category. Unknown categories fall back to a fixed recipe
 * instead of throwing: a new category must never break the card.
 */
export function categoryCoverStyle(category: string): CategoryCoverStyle {
  const hue = HUE_BY_CATEGORY[category] ?? DEFAULT_HUE;
  const pattern = PATTERN_BY_CATEGORY[category] ?? DEFAULT_PATTERN;

  return {
    background: `linear-gradient(135deg, oklch(0.68 0.15 ${hue}) 0%, oklch(0.48 0.16 ${hue + 45}) 100%)`,
    pattern,
  };
}
