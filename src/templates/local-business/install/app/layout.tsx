import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { business } from "../lib/business";
import { fontClass } from "../lib/fonts";
import { getBusinessData, toJsonLd } from "../lib/launch";
import { isReady } from "../lib/leftovers";
import "./globals.css";

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  // As long as the build lists something made up.
  robots: isReady ? undefined : { index: false },
};

const { mode } = business.look;

/** Runs before the first paint, so the page never flashes in the other mode. */
const setMode = `(()=>{const r=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),s=()=>{const d=${mode === "system" ? "q.matches" : mode === "dark"};r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"};s();q.addEventListener("change",s)})()`;

const businessData = getBusinessData(business, {
  image: business.photos.hero.src,
  towns: business.area.places.map(({ name }) => name),
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={business.locale}
      className={mode === "dark" ? `${fontClass} dark` : fontClass}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: setMode }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(businessData) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
