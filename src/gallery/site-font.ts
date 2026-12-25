import { Bricolage_Grotesque } from "next/font/google";

/** On every page, and one of the fonts in the collection. */
export const siteFont = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-site",
  // globals.css has a closer one.
  adjustFontFallback: false,
});
