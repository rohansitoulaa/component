import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getModeScript } from "@/templates/shared/lib/mode-script";
import { app } from "../lib/app";
import { fontClass } from "../lib/fonts";
import "./globals.css";

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  title: { default: app.name, template: `%s, ${app.name}` },
  // Nothing in here is for a search engine. It keeps nobody else out.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClass} suppressHydrationWarning>
      <head>
        {/* Light or dark, as the device is. */}
        <script dangerouslySetInnerHTML={{ __html: getModeScript("system") }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
