import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/**
 * Apple touch icon: the same brand mark as `app/icon.svg` (dark rounded square
 * with a `</>` glyph), generated instead of shipped as a PNG so no `sharp`
 * conversion step is needed.
 */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#101014",
          borderRadius: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#f4f4f5",
            fontSize: 88,
            fontWeight: 700,
            letterSpacing: -6,
          }}
        >
          {"</>"}
        </div>
      </div>
    ),
    { ...size },
  );
}
