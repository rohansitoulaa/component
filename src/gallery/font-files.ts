// Written by npm run fonts, from src/fonts.
import {
  Archivo,
  Caveat,
  Figtree,
  Fraunces,
  Funnel_Display,
  Geist_Mono,
  Geist,
  IBM_Plex_Mono,
  Instrument_Serif,
  Inter,
  Itim,
  JetBrains_Mono,
  Literata,
  Lora,
  Playfair_Display,
  Public_Sans,
  Space_Grotesk,
  Space_Mono,
  Syne,
  Unbounded,
} from "next/font/google";
import "./font-fallbacks.css";
import { siteFont } from "./site-font";

const archivo = Archivo({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const caveat = Caveat({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const figtree = Figtree({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const fraunces = Fraunces({
  axes: ["opsz"],
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const geist = Geist({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const ibmPlexMono = IBM_Plex_Mono({
  weight: ["100", "200", "300", "400", "500", "600", "700"],

  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const instrumentSerif = Instrument_Serif({
  weight: ["400"],

  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const inter = Inter({
  axes: ["opsz"],
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const itim = Itim({
  weight: ["400"],

  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const literata = Literata({
  axes: ["opsz"],
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const lora = Lora({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const publicSans = Public_Sans({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const spaceMono = Space_Mono({
  weight: ["400", "700"],

  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const syne = Syne({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});
const unbounded = Unbounded({
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});

/** By name: the font itself, and what stands in until it has loaded. */
export const fontFiles: Record<string, { family: string; standIn: string }> = {
  archivo: {
    family: archivo.style.fontFamily,
    standIn: '"Archivo Fallback", sans-serif',
  },
  "bricolage-grotesque": {
    family: siteFont.style.fontFamily,
    standIn: '"Bricolage Grotesque Fallback", sans-serif',
  },
  caveat: {
    family: caveat.style.fontFamily,
    standIn: '"Caveat Fallback", sans-serif',
  },
  figtree: {
    family: figtree.style.fontFamily,
    standIn: '"Figtree Fallback", sans-serif',
  },
  fraunces: {
    family: fraunces.style.fontFamily,
    standIn: '"Fraunces Fallback", serif',
  },
  "funnel-display": {
    family: funnelDisplay.style.fontFamily,
    standIn: '"Funnel Display Fallback", sans-serif',
  },
  "geist-mono": {
    family: geistMono.style.fontFamily,
    standIn: '"Geist Mono Fallback", monospace',
  },
  geist: {
    family: geist.style.fontFamily,
    standIn: '"Geist Fallback", sans-serif',
  },
  "ibm-plex-mono": {
    family: ibmPlexMono.style.fontFamily,
    standIn: '"IBM Plex Mono Fallback", monospace',
  },
  "instrument-serif": {
    family: instrumentSerif.style.fontFamily,
    standIn: '"Instrument Serif Fallback", serif',
  },
  inter: {
    family: inter.style.fontFamily,
    standIn: '"Inter Fallback", sans-serif',
  },
  itim: {
    family: itim.style.fontFamily,
    standIn: '"Itim Fallback", sans-serif',
  },
  "jetbrains-mono": {
    family: jetbrainsMono.style.fontFamily,
    standIn: '"JetBrains Mono Fallback", monospace',
  },
  literata: {
    family: literata.style.fontFamily,
    standIn: '"Literata Fallback", serif',
  },
  lora: { family: lora.style.fontFamily, standIn: '"Lora Fallback", serif' },
  "playfair-display": {
    family: playfairDisplay.style.fontFamily,
    standIn: '"Playfair Display Fallback", serif',
  },
  "public-sans": {
    family: publicSans.style.fontFamily,
    standIn: '"Public Sans Fallback", sans-serif',
  },
  "space-grotesk": {
    family: spaceGrotesk.style.fontFamily,
    standIn: '"Space Grotesk Fallback", sans-serif',
  },
  "space-mono": {
    family: spaceMono.style.fontFamily,
    standIn: '"Space Mono Fallback", monospace',
  },
  syne: {
    family: syne.style.fontFamily,
    standIn: '"Syne Fallback", sans-serif',
  },
  unbounded: {
    family: unbounded.style.fontFamily,
    standIn: '"Unbounded Fallback", sans-serif',
  },
};
