import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { getCss, looks } from "./gen.mjs";
export const repo = "C:/Users/rohan/OneDrive/Desktop/Work/Components";
const { bundle } = await import(`file:///${repo}/src/registry/bundle.mjs`);
const here = (p) => new URL(p, import.meta.url);
export async function tailwind(extra, sources, base = true) {
  const { resolve } = createRequire(`${repo}/package.json`);
  const { compile } = createRequire(resolve("@tailwindcss/turbopack"))("@tailwindcss/node");
  const css = readFileSync(`${repo}/src/app/globals.css`, "utf8") + (base ? readFileSync(here("../looks/_base.css"), "utf8") : "") + extra;
  const { build } = await compile(css, { base: `${repo}/src/app`, onDependency() {} });
  return build([...new Set(sources.join(" ").split(/[\s"'`]+/))]);
}
export const allLooks = Object.keys(looks).map(getCss).join("\n");
export const lib = readdirSync(`${repo}/src/library`).map((n) => { try { return readFileSync(`${repo}/src/library/${n}/${n}.tsx`, "utf8"); } catch { return ""; } });
if (process.argv[1].endsWith("build.mjs")) {
  const entry = readFileSync(here("entry.txt"), "utf8");
  const script = bundle(entry).replaceAll("</script", "<\\/script").replaceAll("bg-primary forced-colors:bg-[CanvasText]", "bg-(--primary-ink,var(--primary)) forced-colors:bg-[CanvasText]");
  const ink = "bg-(--primary-ink,var(--primary))";
  const css = "html{scrollbar-gutter:auto!important}::-webkit-scrollbar{width:0}" + (await tailwind(allLooks, [entry, ink, ...lib]));
  const portrait = readFileSync(`${repo}/src/library/profile-card/portrait.svg`, "base64");
  writeFileSync(here("../sheet.css"), readFileSync(here("faces.css"), "utf8").replaceAll("../fonts/", "fonts/") + css);
  writeFileSync(here("../sheet.js"), `window.process={env:{NODE_ENV:"production"}};window.portrait="data:image/svg+xml;base64,${portrait}";${script}`);
  for (const name of Object.keys(looks))
    writeFileSync(here(`../${name}.html`), `<!doctype html>\n<html lang="en" data-look="${name}">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width">\n<title>${name}</title>\n<link rel="stylesheet" href="sheet.css">\n<script>const m=new URLSearchParams(location.search).get("mode")||(parent!==self&&parent.document.documentElement.className)||"light";document.documentElement.className=m;document.documentElement.style.colorScheme=m</script>\n<body>\n<div id="root"></div>\n<script src="sheet.js"></script>\n</html>\n`);
}
