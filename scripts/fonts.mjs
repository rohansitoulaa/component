/**
 * Writes what the site needs to show the fonts in src/fonts:
 *
 *   src/gallery/font-files.ts      how Next.js downloads each one at build
 *   src/gallery/font-fallbacks.css what stands in until it has loaded, at the
 *                                  same width and height
 *   src/registry/font-sizes.json   how large each file is
 *
 *   npm run fonts
 *
 * Next.js only accepts settings that are written out, so they can't come from
 * src/fonts directly. It uses the Chrome on this computer, and Google Fonts.
 */
import { readdir, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import path from "node:path";
import { format } from "prettier";
import { openChrome } from "./chrome.mjs";

registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    const file = new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url);
    return next(file.href, context);
  },
});

const src = path.join(import.meta.dirname, "..", "src");

/** What is on every computer and iPhone, by the first tag that fits: the
    regular file and the bold one, each under both of its names. */
const standIns = {
  serif: {
    generic: "serif",
    regular: ["Times New Roman", "TimesNewRomanPSMT"],
    bold: ["Times New Roman Bold", "TimesNewRomanPS-BoldMT"],
  },
  mono: {
    generic: "monospace",
    regular: ["Courier New", "CourierNewPSMT"],
    bold: ["Courier New Bold", "CourierNewPS-BoldMT"],
  },
  sans: {
    generic: "sans-serif",
    regular: ["Arial", "ArialMT"],
    bold: ["Arial Bold", "Arial-BoldMT"],
  },
};
const getStandIn = ({ tags }) =>
  standIns[["serif", "mono"].find((kind) => tags.includes(kind)) ?? "sans"];

const names = (await readdir(path.join(src, "fonts")))
  .filter((file) => file.endsWith(".ts"))
  .map((file) => file.slice(0, -".ts".length));
const fonts = await Promise.all(
  names.map(async (name) => {
    const { default: font } = await import(`../src/fonts/${name}.ts`);
    return { name, ...font };
  }),
);

/** A file that is on the computer. Its name is needed: asking for the family in
    a heavy weight gives another one, such as Arial Black. */
function getLocal(font, weight) {
  const files = getStandIn(font)[weight >= 600 ? "bold" : "regular"];
  return files.map((file) => `local("${file}")`).join(", ");
}

/** The same files that Next.js downloads. */
async function getGoogleCss({ title, weights, separateFiles, opticalSize }) {
  const family = title.replaceAll(" ", "+");
  const range = `${weights[0]}..${weights.at(-1)}`;
  const get = async (axes) => {
    const response = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:${axes}`,
      // Next.js asks as this browser too. Others get other files.
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
        },
      },
    );
    if (!response.ok) throw new Error(`${title}: Google has no ${axes}`);
    return response.text();
  };
  if (separateFiles) return get(`wght@${weights.join(";")}`);
  if (!opticalSize) return get(`wght@${range}`);
  return get(`opsz,wght@${opticalSize.join("..")},${range}`);
}

/** Runs in the page: how wide and tall text is, beside its stand-in. */
async function measure({ css, family, checks }) {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.replaceChildren(style);
  const line = document.createElement("span");
  line.style.whiteSpace = "nowrap";
  document.body.replaceChildren(line);
  const pen = document.createElement("canvas").getContext("2d");

  const results = [];
  for (const { weight, size, text } of checks) {
    for (const name of [family, `Stand-in ${weight}`]) {
      await document.fonts.load(`${weight} ${size}px "${name}"`, text);
    }
    line.textContent = text;
    const getWidth = (name) => {
      line.style.font = `${weight} ${size}px "${name}"`;
      return line.getBoundingClientRect().width;
    };
    const ratio = getWidth(family) / getWidth(`Stand-in ${weight}`);
    pen.font = `${weight} ${size}px "${family}"`;
    const { fontBoundingBoxAscent, fontBoundingBoxDescent } =
      pen.measureText("x");
    results.push({
      ratio,
      ascent: fontBoundingBoxAscent / size / ratio,
      descent: fontBoundingBoxDescent / size / ratio,
    });
  }
  return results;
}

const percent = (number) => `${(number * 100).toFixed(1)}%`;
const toId = (name) =>
  name.replaceAll(/-(\w)/g, (_, letter) => letter.toUpperCase());

const chrome = await openChrome();
const faces = [];
const sizes = {};
try {
  const { targetId } = await chrome.send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await chrome.send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });

  for (const font of fonts) {
    const { name, title, weights, headline, sample } = font;
    const css = await getGoogleCss(font);
    const files = [...css.matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)].map(
      ([, url]) => url,
    );
    const lengths = await Promise.all(
      files.map(async (url) => (await (await fetch(url)).blob()).size),
    );
    if (files.length === 0) throw new Error(`${title}: no file for Latin`);
    sizes[name] = Math.round(Math.max(...lengths) / 1024);

    // Each weight with the text and size it is shown at.
    const checks = weights.map((weight) => {
      if (weight === headline.weight) {
        return { weight, size: 56, text: `${font.line} ${sample.headline}` };
      }
      return weight === 400
        ? { weight, size: 17, text: sample.text }
        : { weight, size: 28, text: font.line };
    });
    const locals = weights.map(
      (weight) => `@font-face {
  font-family: "Stand-in ${weight}";
  font-weight: ${weight};
  src: ${getLocal(font, weight)};
}`,
    );
    const given = { css: css + locals.join("\n"), family: title, checks };
    const { result, exceptionDetails } = await chrome.send(
      "Runtime.evaluate",
      {
        expression: `(${measure})(${JSON.stringify(given)})`,
        awaitPromise: true,
        returnByValue: true,
      },
      sessionId,
    );
    if (exceptionDetails) throw new Error(`${title} can't be measured`);

    result.value.forEach(({ ratio, ascent, descent }, index) => {
      faces.push(`@font-face {
  font-family: "${title} Fallback";
  font-weight: ${weights[index]};
  src: ${getLocal(font, weights[index])};
  size-adjust: ${percent(ratio)};
  ascent-override: ${percent(ascent)};
  descent-override: ${percent(descent)};
  line-gap-override: 0%;
}`);
    });
  }
} finally {
  await chrome.close();
}

const note = "Written by npm run fonts, from src/fonts.";
// Already on every page. A second copy would be downloaded again.
const own = "Bricolage Grotesque";
const downloads = fonts.filter(({ title }) => title !== own);
const calls = downloads.map(
  ({ name, title, weights, separateFiles, opticalSize }) =>
    `const ${toId(name)} = ${title.replaceAll(" ", "_")}({
  ${separateFiles ? `weight: ${JSON.stringify(weights.map(String))},` : ""}
  ${opticalSize ? `axes: ["opsz"],` : ""}
  subsets: ["latin"],
  preload: false,
  adjustFontFallback: false,
});`,
);
const code = `// ${note}
import { ${downloads.map(({ title }) => title.replaceAll(" ", "_")).join(", ")} } from "next/font/google";
import "./font-fallbacks.css";
import { siteFont } from "./site-font";

${calls.join("\n")}

/** By name: the font itself, and what stands in until it has loaded. */
export const fontFiles: Record<string, { family: string; standIn: string }> = {
${fonts
  .map(
    (font) =>
      `"${font.name}": { family: ${font.title === own ? "siteFont" : toId(font.name)}.style.fontFamily, standIn: '"${font.title} Fallback", ${getStandIn(font).generic}' },`,
  )
  .join("\n")}
};
`;

const write = async (file, text, parser) =>
  writeFile(path.join(src, file), await format(text, { parser }));
await Promise.all([
  write("gallery/font-files.ts", code, "typescript"),
  write(
    "gallery/font-fallbacks.css",
    `/* ${note} */\n${faces.join("\n\n")}`,
    "css",
  ),
  write("registry/font-sizes.json", JSON.stringify(sizes), "json"),
]);
process.stdout.write(`Wrote ${fonts.length} fonts.\n`);
