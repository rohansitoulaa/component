import { writeFileSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { looks } from "./gen.mjs"; import { open } from "./shot.mjs";
const root = new URL("../", import.meta.url).href, dir = fileURLToPath(new URL("../shots/", import.meta.url));
const names = ["poster", "splash", "hazard", "matchbox", "dango", "cyanotype", "seventies", "courtyard"];
for (const mode of ["light", "dark"]) writeFileSync(new URL(`../all-eight-${mode}.html`, import.meta.url), `<!doctype html><meta charset=utf-8><title>All eight, ${mode}</title><style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr);background:#888}iframe{border:0;width:100%;height:760px;display:block}@media(width<1200px){body{grid-template-columns:repeat(2,1fr)}}@media(width<700px){body{grid-template-columns:1fr}}</style>${names.map((n) => `<iframe title="${n}" src="${n}.html?part=tile&mode=${mode}"></iframe>`).join("")}`);
const b = await open(); const what = process.argv[2];
try {
  if (!what || what === "all") for (const mode of ["light", "dark"]) await b.page(`${root}all-eight-${mode}.html`, 1920, 1520, { file: `${dir}all-eight-${mode}.png`, wait: 3500 });
  if (what && what !== "all") for (const n of what === "each" ? names : what.split(",")) for (const mode of ["light", "dark"]) for (const w of [1440, 375]) await b.page(`${root}${n}.html?mode=${mode}`, w, 900, { full: true, file: `${dir}${n}-${mode}-${w}.png`, wait: 1500 });
} finally { await b.close(); }
