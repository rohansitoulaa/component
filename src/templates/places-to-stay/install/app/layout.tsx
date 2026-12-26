import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getBusinessData, toJsonLd } from "@/templates/shared/lib/launch";
import { getModeScript } from "@/templates/shared/lib/mode-script";
import { agency } from "../lib/agency";
import { getAgencyData } from "../lib/agency-data";
import { fontClass } from "../lib/fonts";
import { isReady } from "../lib/leftovers";
import "./globals.css";

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(agency.url),
  // As long as the build lists something made up.
  robots: isReady ? undefined : { index: false },
};

/** Made again every day, because the season that comes is another one some day. */
export const revalidate = 86400;

const { mode } = agency.look;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={agency.locale}
      className={mode === "dark" ? `${fontClass} dark` : fontClass}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: getModeScript(mode) }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLd(getBusinessData(agency, getAgencyData(agency))),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
