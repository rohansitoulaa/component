import { ImageResponse } from "next/og";
import { business } from "../lib/business";
import { shareFont } from "../lib/fonts";
import { getShareFonts } from "@/templates/shared/lib/share-font";

export const alt = `${business.name}: ${business.what}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** What a chat shows when somebody sends the link. */
export default async function Image() {
  const { background, foreground } = business.look.share;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 72,
        background,
        color: foreground,
        fontWeight: 700,
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 104,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
        }}
      >
        {business.copy.home.title}
      </div>
      <div style={{ display: "flex", fontSize: 40 }}>{business.name}</div>
    </div>,
    { ...size, fonts: await getShareFonts(shareFont) },
  );
}
