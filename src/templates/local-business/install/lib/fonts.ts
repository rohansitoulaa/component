import { Bricolage_Grotesque } from "next/font/google";

/** The font of the whole site. */
const text = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-text",
});

/*
 * For other headings, load a second font with `variable: "--font-heading-site"`
 * and add its `variable` here.
 */
export const fontClass = text.variable;

/** The same family on the icon and the picture of a shared link. */
export const shareFont = {
  family: "Bricolage Grotesque",
  weight: 700,
} as const;
