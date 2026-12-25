import type { Viewport } from "next";
import type { ReactNode } from "react";
import { business } from "../lib/business";
import { fontClass } from "../lib/fonts";
import "./globals.css";

export const viewport: Viewport = { viewportFit: "cover" };

const { mode } = business.look;

/** Runs before the first paint, so the page never flashes in the other mode. */
const setMode = `(()=>{const r=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),s=()=>{const d=${mode === "system" ? "q.matches" : mode === "dark"};r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"};s();q.addEventListener("change",s)})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={business.locale}
      className={mode === "dark" ? `${fontClass} dark` : fontClass}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: setMode }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
