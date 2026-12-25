import { Literata, Public_Sans } from "next/font/google";

/** Text, prices and times. */
const text = Public_Sans({ subsets: ["latin"], variable: "--font-text" });

/** Headings, and the name in the header. It draws finer letters when large. */
const headings = Literata({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-heading-site",
});

export const fontClass = `${text.variable} ${headings.variable}`;

/** The headings' font on the icon and the picture of a shared link. */
export const shareFont = { family: "Literata", weight: 700 } as const;
