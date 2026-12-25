import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getBusinessData, toJsonLd } from "@/templates/shared/lib/launch";
import { getModeScript } from "@/templates/shared/lib/mode-script";
import { fontClass } from "../lib/fonts";
import { hotel } from "../lib/hotel";
import { getHotelData } from "../lib/hotel-data";
import { isReady } from "../lib/leftovers";
import "./globals.css";

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(hotel.url),
  // As long as the build lists something made up.
  robots: isReady ? undefined : { index: false },
};

/** Made again every day, because a page only has the tides around its day. */
export const revalidate = 86400;

const { mode } = hotel.look;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={hotel.locale}
      className={mode === "dark" ? `${fontClass} dark` : fontClass}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: getModeScript(mode) }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLd(getBusinessData(hotel, getHotelData(hotel))),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
