import { readFileSync, writeFileSync, readdirSync } from "node:fs"; import { fileURLToPath } from "node:url";
import { repo, tailwind, allLooks, lib } from "./build.mjs"; import { looks } from "./gen.mjs"; import { open } from "./shot.mjs";
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [readFileSync(`${d}/${e.name}`, "utf8")] : []));
const used = new Set(Object.values(looks).flatMap((l) => [l.font, l["font-display"]].map((f) => /"([^"]+)"/.exec(f)[1])));
const faces = readFileSync(here("faces.css"), "utf8").split("\n").filter((f) => used.has(/"([^"]+)"/.exec(f)[1])).map((f) => f.replace(/\.\.\/fonts\/([^"]+)/, (_, n) => `data:font/woff2;base64,${readFileSync(here(`../fonts/${n}`), "base64")}`)).join("\n");
export const css = faces + (await tailwind(allLooks, [...lib, ...walk(`${repo}/src/library`), ...walk(`${repo}/src/gallery`), ...walk(`${repo}/src/app`)])) + `
.look-swatch{position:relative;width:44px;height:36px;border-radius:9px!important;display:grid;place-items:center;cursor:pointer;font-size:15px!important;line-height:1;overflow:hidden;border:0}
.look-swatch b{font-family:var(--font-display,inherit);font-weight:var(--display-weight,700);position:relative}
.look-swatch i{position:absolute;right:5px;bottom:5px;width:9px;height:9px;border-radius:99px;background:var(--fill,none) var(--primary)}
.look-swatch[aria-pressed=true]{outline:2px solid light-dark(#1f1e20,#f7eddc);outline-offset:2px}`;
export const picks = { button: "poster", "icon-button": "matchbox", "arrow-reveal-button": "cyanotype", "blur-lift-button": "dango", "copy-button": "seventies", "cube-flip-button": "courtyard", "download-button": "matchbox", "encrypt-button": "hazard", "hold-button": "courtyard", "inline-confirm-button": "splash", "light-glass-button": "poster", "liquid-carve-button": "seventies", "magnet-lines-button": "cyanotype", "magnetic-button": "splash", "neon-glow-button": "hazard", "orbit-border-button": "cyanotype", "prism-ring-button": "dango", "radial-reveal-button": "matchbox", "ripple-button": "courtyard", "send-button": "dango", "slide-fill-button": "cyanotype", "slide-text-button": "seventies", "slide-to-confirm": "hazard", "spider-button": "matchbox", "starfield-button": "cyanotype", "tactile-button": "dango", "tilt-button": "poster", "undo-button": "seventies", "venom-button": "splash", "volume-button": "courtyard", "water-button": "cyanotype", "bell-toggle": "dango", "choice-chips": "splash", "like-button": "matchbox", "segmented-control": "seventies", "theme-toggle": "courtyard", "toggle-button": "poster", "liquid-switch": "cyanotype", "squish-switch": "dango", "status-switch": "hazard", switch: "poster" };
const names = ["poster", "splash", "hazard", "matchbox", "dango", "cyanotype", "seventies", "courtyard"];
const home = { cyanotype: "dark", hazard: "dark" };
const wear = `const home=${JSON.stringify(home)};const wear=(e,l,m)=>{e.dataset.look=l;m??=home[l]??"light";e.classList.add(m);e.style.colorScheme=m};`;
const put = `(css => { document.head.append(Object.assign(document.createElement("style"), { textContent: css })); document.querySelectorAll("nextjs-portal").forEach(e => e.remove()); })(${JSON.stringify(css)})`;
const save = (file) => async (ev) => {
  const html = await ev(`(async () => { const c = document.documentElement.cloneNode(true); c.querySelectorAll("script,nextjs-portal,link[rel=preload],link[rel=modulepreload]").forEach(e => e.remove()); let css = ""; for (const l of c.querySelectorAll("link[rel=stylesheet]")) { css += await (await fetch(l.getAttribute("href"))).text(); l.remove(); } const s = document.createElement("style"); s.textContent = css; c.querySelector("head").prepend(s); return "<!doctype html>" + c.outerHTML; })()`);
  writeFileSync(here(`../${file}.html`), html);
};
if (process.argv[1].endsWith("gallery.mjs")) {
  const b = await open(), only = process.argv[2] ?? "all"; const site = "http://localhost:3100";
  const mode = (m) => `document.querySelectorAll("[data-mode]").forEach(e => e.dataset.mode = ${JSON.stringify(m)}); document.documentElement.classList.toggle("dark", ${m === "dark"})`;
  try {
    if (only !== "component") for (const m of ["dark", "light"]) {
      await b.page(`${site}/buttons`, 1440, 1000, { full: true, wait: 4000, file: here(`../shots/buttons-before-${m}.png`), run: async (ev) => { await ev(mode(m) + `;document.querySelectorAll("nextjs-portal").forEach(e => e.remove());0`); if (m === "dark") await save("buttons-before")(ev); await new Promise((r) => setTimeout(r, 500)); } });
      await b.page(`${site}/buttons`, 1440, 1000, { full: true, wait: 4000, file: here(`../shots/buttons-after-${m}.png`), run: async (ev) => {
        await ev(put + `;${mode(m)};const picks=${JSON.stringify(picks)};${wear}for (const a of document.querySelectorAll('main li a[href^="/components/"]')) { const n = a.getAttribute("href").split("/").pop(); const box = a.previousElementSibling; if (picks[n] && box) wear(box, picks[n]); } document.fonts.ready.then(()=>0)`);
        await new Promise((r) => setTimeout(r, 1200)); if (m === "dark") await save("buttons-after")(ev); } });
    }
    const swatches = (on) => `<div role="group" aria-label="Look" style="display:flex;flex-wrap:wrap;gap:10px;margin-right:auto;align-items:center">${["magpie", ...names].map((n) => `<button type="button" title="${n[0].toUpperCase() + n.slice(1)}" aria-label="${n}" aria-pressed="${n === on}" ${n === "magpie" ? 'class="look-swatch" style="background:var(--background);color:var(--foreground)"' : `data-look="${n}" class="look-swatch ${home[n] ?? "light"}" style="color-scheme:${home[n] ?? "light"}"`}><b>Aa</b><i></i></button>`).join("")}<span style="font-weight:600;font-size:14px;margin-left:4px">${on[0].toUpperCase() + on.slice(1)}</span></div>`;
    for (const [comp, look, w, m] of [["button", "poster", 1440, "dark"], ["pricing-card", "seventies", 1440, "light"], ["profile-card", "courtyard", 1440, "dark"], ["button", "splash", 375, "light"]])
      await b.page(`${site}/components/${comp}`, w, w === 375 ? 1100 : 1000, { wait: 4000, file: here(`../shots/component-${comp}-${look}-${w}.png`), run: async (ev) => {
        await ev(put + `;${mode(m)};${wear}wear(document.querySelector("[data-preview]").parentElement,${JSON.stringify(look)});const h=document.getElementById("customize");const row=h.parentElement;row.style.flexWrap="wrap";h.insertAdjacentHTML("afterend",${JSON.stringify(swatches(look))});if(innerWidth<600)row.children[1].style.order=3;0`);
        await new Promise((r) => setTimeout(r, 1000)); if (w === 1440 && comp === "button") await save("component-page")(ev); } });
  } finally { await b.close(); }
}
