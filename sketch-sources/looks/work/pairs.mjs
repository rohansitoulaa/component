import { looks } from "./gen.mjs";
const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, "0")).join("");
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const [name, look] of Object.entries(looks)) for (const m of [0, 1]) {
  const v = (k) => { let x = look[k] ?? look[{ "card-foreground": "foreground", "popover-foreground": "foreground", "accent-foreground": "foreground", "primary-ink": "primary" }[k]]; return Array.isArray(x) ? x[m] : x; };
  const stops = (k) => [...(v(k) ?? "").replaceAll("%23", "#").matchAll(/#[0-9a-f]{6}/g)].map((x) => x[0]);
  const bad = []; const t = (what, a, b, min) => { const c = cr(a, b); if (c < min) bad.push(`${what} ${c.toFixed(2)}`); };
  for (const g of new Set([v("background"), ...(name === "hazard" || (name === "poster" && m) ? [] : stops("ground"))])) { t(`fg/ground ${g}`, v("foreground"), g, 4.5); t(`mutedfg/ground ${g}`, v("muted-foreground"), g, 4.5); t(`ink/ground ${g}`, v("primary-ink"), g, 4.5); }
  for (const s of ["card", "popover", "muted"]) { const f = s === "muted" ? v("foreground") : v(s + "-foreground"); t(`fg/${s}`, f, v(s), 4.5); t(`mutedfg/${s}`, v("muted-foreground"), v(s), 4.5); t(`ink/${s}`, v("primary-ink"), v(s), 4.5); t(`destr text/${s}`, v("destructive"), v(s), 4.5); }
  for (const s of ["primary", "secondary", "accent", "destructive"]) t(`${s}-fg`, v(s + "-foreground"), v(s), 4.5);
  t("fg/mark", v("foreground"), v("mark"), 4.5); t("mutedfg/secondary", v("muted-foreground"), v("secondary"), 4.5); t("mutedfg/accent", v("muted-foreground"), v("accent"), 4.5);
  if (!["seventies"].includes(name)) for (const f of stops("fill")) t(`primary-fg/fill ${f}`, v("primary-foreground"), f, 4.5);
  for (const s of ["card", "background"]) { t(`secondary/70 on ${s}`, v("secondary-foreground"), mix(v("secondary"), v(s), 0.7), 4.5); t(`primary/85 on ${s}`, v("primary-foreground"), mix(v("primary"), v(s), 0.85), 4.5); }
  t("quiet on inverted", mix(v("background"), v("foreground"), 0.75), v("foreground"), 4.5);
  t("input/card", v("input"), v("card"), 3); for (const s of ["background", "card"]) { t(`ring/${s}`, v("ring"), v(s), 3); }
  console.log(name, m ? "dark " : "light", bad.length ? bad.join(" | ") : "ok");
}
