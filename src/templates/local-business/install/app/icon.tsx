import { ImageResponse } from "next/og";
import { business } from "../lib/business";
import { shareFont } from "../lib/fonts";
import { getShareFonts } from "@/templates/shared/lib/share-font";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** The first letter, in the colours of the shared picture. */
export default async function Icon() {
  const { background, foreground } = business.look.share;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        borderRadius: 14,
        background,
        color: foreground,
        fontSize: 48,
        fontWeight: 700,
      }}
    >
      {business.shortName.slice(0, 1)}
    </div>,
    { ...size, fonts: await getShareFonts(shareFont) },
  );
}
