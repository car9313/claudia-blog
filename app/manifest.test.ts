import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { site } from "@/lib/site";

import manifest from "./manifest";

describe("web app manifest", () => {
  it("declares an installable standalone blog", () => {
    const result = manifest();

    expect(result).toMatchObject({
      name: site.title,
      short_name: site.name,
      description: site.description,
      start_url: "/",
      scope: "/",
      display: "standalone",
    });
    expect(result.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          src: "/icons/icon-192.png",
          sizes: "192x192",
          type: "image/png",
        }),
        expect.objectContaining({
          src: "/icons/icon-512.png",
          sizes: "512x512",
          type: "image/png",
        }),
      ]),
    );

    for (const size of [192, 512]) {
      const icon = readFileSync(
        join(process.cwd(), "public", "icons", `icon-${size}.png`),
      );

      expect(icon.subarray(1, 4).toString()).toBe("PNG");
      expect(icon.readUInt32BE(16)).toBe(size);
      expect(icon.readUInt32BE(20)).toBe(size);
    }
  });
});
