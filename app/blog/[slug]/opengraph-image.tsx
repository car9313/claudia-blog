import { ImageResponse } from "next/og";

import { getAllPostsCached } from "@/lib/posts.server";
import { site } from "@/lib/site";

export const alt = "Portada del post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Per-post Open Graph image. Only the default font is used on purpose: shipping
 * a font file would mean bundling a binary for a route that renders once per
 * post at build time.
 */
export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getAllPostsCached();
  const post = posts.find((candidate) => candidate.slug === slug);

  const title = post?.title ?? site.name;
  const category = post?.category ?? site.name;
  const date = post?.date ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#101014",
          backgroundImage:
            "radial-gradient(circle at 85% 0%, #7c3aed33, transparent 60%)",
          color: "#f4f4f5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              borderRadius: 18,
              border: "3px solid #f4f4f5",
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: -1,
            }}
          >
            {"</>"}
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#a1a1aa" }}>
            {site.name}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: title.length > 90 ? 52 : 68,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: -1.5,
            maxWidth: 1000,
          }}
        >
          {title}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 28,
            color: "#a1a1aa",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "8px 20px",
              borderRadius: 999,
              border: "2px solid #7c3aed",
              color: "#c4b5fd",
            }}
          >
            {category}
          </div>
          <div style={{ display: "flex" }}>{date}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
