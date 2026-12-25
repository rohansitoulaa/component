import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { defaultMode, restoreMode } from "@/gallery/mode";
import { siteName } from "@/site";
import "./globals.css";

const siteFont = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-site",
  // globals.css has a closer one.
  adjustFontFallback: false,
});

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
