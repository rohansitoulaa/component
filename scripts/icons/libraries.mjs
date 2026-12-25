/**
 * Where each library's icons are read from, and with which reader. A new
 * library needs an entry here, one in `src/icons/licences.ts` for its name
 * and licences, and a reader when its files look different.
 */
import { readLine } from "./readers/line.mjs";
import { readMotionIcon } from "./readers/motion.mjs";
import { readTwoTone } from "./readers/two-tone.mjs";

/** @type {Record<string, {
 *   commit: string,
 *   folders: string[],
 *   styles?: string[],
 *   toFile: (entry: { slug: string, source: string }) => string,
 *   toSlug: (slug: string) => string,
 *   read: (source: string, fileName: string) => object,
 * }>} */
export const libraries = {
  "lucide-animated": {
    commit: "c7324af9a2c391b3f9e99694ba6e2b9650603e44",
    folders: ["icons"],
    toFile: ({ slug }) => `icons/${slug}.tsx`,
    toSlug: (slug) => slug,
    read: readMotionIcon,
  },
  animateicons: {
    commit: "06faab6a218c9d730862528989834a9e2cb867b4",
    folders: ["icons/lucide", "icons/huge"],
    toFile: ({ source }) => source.split("/blob/main/")[1],
    // Its own names start with the set they are from.
    toSlug: (slug) => slug.replace(/^(lu|hu)-/, ""),
    read: readMotionIcon,
  },
  kubai: {
    commit: "269a5d1e70007228256cb1f5bad71e8080bc4ef3",
    folders: ["icons-duotone", "icons-line"],
    // Not the layered style. Its files are long, built on filters and masks,
    // and turn into plain blobs when the text colour is light.
    styles: ["kubai-line", "kubai-two-tone"],
    toFile: ({ source }) => source.split("/blob/master/")[1],
    toSlug: (slug) => slug,
    read: (source, fileName) =>
      fileName.startsWith("icons-line/")
        ? readLine(source).record
        : readTwoTone(source).record,
  },
};
