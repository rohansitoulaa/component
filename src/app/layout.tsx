import type { Metadata } from "next";
import { defaultMode, restoreMode } from "@/gallery/mode";
import { siteFont } from "@/gallery/site-font";
import { siteName } from "@/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: siteName, template: `%s | ${siteName}` },
  description: "React components, ready to install.",
  robots: { index: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-mode={defaultMode}
      className={siteFont.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: restoreMode }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
