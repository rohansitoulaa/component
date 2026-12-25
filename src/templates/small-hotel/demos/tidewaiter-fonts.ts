import { Literata, Public_Sans } from "next/font/google";

// Not preloaded, because this is only the preview.
export const text = Public_Sans({ subsets: ["latin"], preload: false });
export const headings = Literata({
  subsets: ["latin"],
  axes: ["opsz"],
  preload: false,
});
