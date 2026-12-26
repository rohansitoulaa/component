import { Funnel_Display, Geist } from "next/font/google";

/** Text, prices and minutes. */
const text = Geist({ subsets: ["latin"], variable: "--font-text" });

/** Headings, and the name in the header. */
const headings = Funnel_Display({
  subsets: ["latin"],
  variable: "--font-heading-site",
});

export const fontClass = `${text.variable} ${headings.variable}`;

/** The headings' font on the icon and the picture of a shared link. */
export const shareFont = { family: "Funnel Display", weight: 600 } as const;
