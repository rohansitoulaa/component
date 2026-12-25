import { Archivo, Figtree } from "next/font/google";

// Not preloaded, because the other business has them in its script too.
export const text = Figtree({ subsets: ["latin"], preload: false });
export const headings = Archivo({ subsets: ["latin"], preload: false });
