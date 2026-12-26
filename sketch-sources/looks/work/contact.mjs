import { writeFileSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { open } from "./shot.mjs";
const names = ["poster", "splash", "hazard", "matchbox", "dango", "cyanotype", "seventies", "courtyard"];
const b = await open();
try { for (const w of [1440, 375]) for (const mode of ["light", "dark"]) {
  const f = `contact-${w}-${mode}`;
  writeFileSync(new URL(`../${f}.html`, import.meta.url), `<!doctype html><meta charset=utf-8><title>${f}</title><style>body{margin:0;padding:16px;background:#777;display:grid;gap:16px;grid-template-columns:repeat(${w === 375 ? 8 : 4},1fr);align-items:start}img{width:100%;display:block}</style>${names.map((n) => `<a href="${n}.html?mode=${mode}"><img src="shots/${n}-${mode}-${w}.png" alt="${n}"></a>`).join("")}`);
  await b.page(new URL(`../${f}.html`, import.meta.url).href, 2000, 900, { full: true, wait: 1500, file: fileURLToPath(new URL(`../shots/${f}.png`, import.meta.url)) });
} } finally { await b.close(); }
