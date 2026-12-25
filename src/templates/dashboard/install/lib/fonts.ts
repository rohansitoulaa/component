import { Inter } from "next/font/google";

const text = Inter({ subsets: ["latin"], variable: "--font-text" });

export const fontClass = text.variable;

/** The letter in the tab. */
export const iconFont = { family: "Inter", weight: 700 } as const;
