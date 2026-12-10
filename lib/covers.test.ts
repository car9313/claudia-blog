import { describe, expect, it } from "vitest";

import { categoryNames } from "@/data/categories";
import { categoryCoverStyle } from "./covers";

describe("categoryCoverStyle", () => {
  it("is deterministic for the same category", () => {
    expect(categoryCoverStyle("React")).toEqual(categoryCoverStyle("React"));
  });

  it("gives every configured category a distinct background", () => {
    const backgrounds = categoryNames.map(
      (category) => categoryCoverStyle(category).background,
    );

    expect(new Set(backgrounds).size).toBe(categoryNames.length);
  });

  it("gives every configured category a distinct pattern", () => {
    const patterns = categoryNames.map(
      (category) => categoryCoverStyle(category).pattern,
    );

    expect(new Set(patterns).size).toBe(categoryNames.length);
  });

  it("uses oklch so the cover follows the project color system", () => {
    for (const category of categoryNames) {
      expect(categoryCoverStyle(category).background).toContain("oklch(");
    }
  });

  it("falls back to a fixed recipe for an unknown category instead of throwing", () => {
    const unknown = categoryCoverStyle("Categoría inventada");

    expect(unknown).toEqual(categoryCoverStyle("Otra que tampoco existe"));
    expect(unknown.background).toContain("oklch(");
    expect(unknown.pattern.length).toBeGreaterThan(0);
  });
});
