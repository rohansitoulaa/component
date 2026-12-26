import { Funnel_Display, Geist } from "next/font/google";

// Not preloaded, because this is only the preview.
export const text = Geist({ subsets: ["latin"], preload: false });
export const headings = Funnel_Display({ subsets: ["latin"], preload: false });
