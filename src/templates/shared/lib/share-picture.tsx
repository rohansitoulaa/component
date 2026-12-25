import { ImageResponse } from "next/og";
import { getShareFonts } from "./share-font";

/* The two pictures a build makes. Both are bold letters on one ground. */

type Share = {
  /** As hex. */
  background: string;
  foreground: string;
  font: Parameters<typeof getShareFonts>[0];
};

export const iconSize = { width: 64, height: 64 };
export const pictureSize = { width: 1200, height: 630 };

/** The first letter of the name, for the tab. */
export async function makeIcon(
  name: string,
  { background, foreground, font }: Share,
) {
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
      {name.slice(0, 1)}
    </div>,
    { ...iconSize, fonts: await getShareFonts(font) },
  );
}

/** What a chat shows when somebody sends the link. */
export async function makePicture(
  { title, name }: { title: string; name: string },
  { background, foreground, font }: Share,
) {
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
        {title}
      </div>
      <div style={{ display: "flex", fontSize: 40 }}>{name}</div>
    </div>,
    { ...pictureSize, fonts: await getShareFonts(font) },
  );
}
