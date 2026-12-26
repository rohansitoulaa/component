import { writeFileSync } from "node:fs";
const out = new URL("../looks/", import.meta.url);
const uri = (w, h, body, more = "") =>
  `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'${more}>${body}</svg>`.replaceAll("#", "%23").replaceAll("<", "%3C").replaceAll(">", "%3E")}")`;
const rand = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const n = (x) => Math.round(x);

/* Thrown paint: a body with fingers, and drops that flew on. */
function splat(cx, cy, r, color, seed) {
  const next = rand(seed); let d = "", drops = "";
  const at = (a, len) => `${n(cx + Math.cos(a) * len)} ${n(cy + Math.sin(a) * len)}`;
  const dot = (a, len, s) => (drops += `<circle cx='${n(cx + Math.cos(a) * len)}' cy='${n(cy + Math.sin(a) * len)}' r='${n(s)}'/>`);
  let body = `<circle cx='${cx}' cy='${cy}' r='${n(r * 0.66)}'/>`;
  for (let i = 0; i < 7; i++) { const b = i * 0.9 + next(), far = r * (0.2 + next() * 0.28); body += `<circle cx='${n(cx + Math.cos(b) * far)}' cy='${n(cy + Math.sin(b) * far)}' r='${n(r * (0.34 + next() * 0.18))}'/>`; }
  const count = 19; let a = next();
  for (let i = 0; i < count; i++) {
    const step = ((Math.PI * 2) / count) * (0.7 + next() * 0.6);
    const long = next() ** 2.2, len = r * (0.86 + long * 1.05), wide = 0.04 + next() * 0.09, tip = r * (0.02 + next() ** 2 * 0.055);
    const neck = Math.atan2(tip * 0.45, len);
    d += `M${at(a - wide * 2.6, r * 0.62)}Q${at(a - wide * 0.9, r * 0.78)} ${at(a - neck, len)}L${at(a + neck, len)}Q${at(a + wide * 0.9, r * 0.78)} ${at(a + wide * 2.6, r * 0.62)}Z`;
    dot(a, len, tip);
    if (next() > 0.35) dot(a + (next() - 0.5) * 0.12, len + r * (0.18 + next() * 0.5), tip * (0.3 + next() * 0.6));
    a += step;
  }
  return `<g fill='${color}'>${body}<path d='${d}'/>${drops}</g>`;
}
const splash = (c) =>
  uri(1440, 900, splat(1130, 230, 250, c[0], 71) + splat(330, 760, 220, c[1], 1234) + splat(840, 640, 150, c[2], 91) + splat(560, 90, 105, c[3], 555) + splat(1290, 760, 120, c[1], 77) + splat(60, 150, 90, c[2], 31), " preserveAspectRatio='xMidYMid slice'");

/* A fern laid on the paper. */
function fern(x, y, len, tilt, color, seed) {
  const next = rand(seed); let s = "";
  for (let i = 0; i < 30; i++) {
    const t = i / 30, side = Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) * len * 0.3 * (0.9 + next() * 0.2), px = 0, py = -t * len;
    const ex = px + side, ey = py - side * 0.42, w = len * 0.013;
    s += `M${n(px)} ${n(py)}Q${n(px + side * 0.5)} ${n(py - side * 0.05 - w * 2)} ${n(ex)} ${n(ey)}Q${n(px + side * 0.45)} ${n(py - side * 0.05 + w)} ${n(px)} ${n(py + w)}Z`;
  }
  const stem = Array.from({ length: 12 }, (_, i) => `${n(0)} ${n((-i / 11) * len)}`).join("L");
  return `<g fill='${color}' transform='translate(${x} ${y}) rotate(${tilt})'><path id='f${seed}' d='${s}'/><use href='#f${seed}' transform='scale(-1 1)'/><path d='M0 ${n(len * 0.12)}L${stem}' fill='none' stroke='${color}' stroke-width='${(len * 0.007).toFixed(1)}'/></g>`;
}
const plate = (c) => uri(1440, 900, fern(1130, 900, 860, 12, c[0], 5) + fern(780, 980, 560, -24, c[1], 8), " preserveAspectRatio='xMaxYMid slice'");

const arcs = (c) => {
  const w = 5; let at = 42; const stops = [`transparent ${at}%`];
  for (const color of c) { stops.push(`${color} ${at}% ${(at + w).toFixed(1)}%`); at += w; }
  return `radial-gradient(circle farthest-side at 100% 100%, ${stops.join(", ")}, transparent ${at.toFixed(1)}%)`;
};
const ld = (a, b) => (a === b ? a : `light-dark(${a}, ${b})`);

export const looks = {
  poster: {
    background: ["#ffc21f", "#120c0f"], foreground: ["#140b10", "#fff6ea"], card: ["#fffaf0", "#1f1519"], popover: ["#ffffff", "#2a1c22"],
    primary: ["#ff7f45", "#ff8a4d"], "primary-foreground": ["#140b10", "#140b10"], "primary-ink": ["#5c0027", "#ffe0cc"],
    secondary: ["#140b10", "#fff0d6"], "secondary-foreground": ["#fff3cf", "#140b10"], muted: ["#ffe08a", "#2a1c22"], "muted-foreground": ["#3d2229", "#fdeee0"],
    accent: ["#d4f06a", "#3c4a0e"], mark: ["#d4f06a", "#4a4a08"], destructive: ["#a80f1c", "#ff9b8f"], "destructive-foreground": ["#fff8f4", "#2e0b08"],
    border: ["#140b10", "#5c434c"], input: ["#6b4a52", "#a88a94"], ring: ["#140b10", "#fff6ea"],
    ground: ["linear-gradient(168deg in oklab, #ff5c9d, #ff8a3d 34%, #ffd21f 64%, #a6e22e)", "linear-gradient(90deg in oklab, #ff5c9d, #ff8a3d 34%, #ffd21f 64%, #a6e22e) bottom / 100% 12px no-repeat"],
    fill: "linear-gradient(100deg in oklab, #ffd21f, #ff8a3d 45%, #ff5c9d)", "fill-size": "170% 100%",
    font: '"Archivo", sans-serif', "font-display": '"Archivo", sans-serif', "display-weight": 900, "display-size": 1.12, radius: "0.375rem", shadow: "none", line: "1px", lift: ["0 0 0 2px #140b10", "none"],
  },
  splash: {
    background: ["#ffffff", "#150d26"], foreground: ["#1c1030", "#fbf6ff"], card: ["#ffffff", "#20153a"], popover: ["#ffffff", "#2a1d49"],
    primary: ["#6a1fc2", "#c9a2ff"], "primary-foreground": ["#ffffff", "#1c0b38"], "primary-ink": ["#3f0f80", "#e6d5ff"],
    secondary: ["#ffd60a", "#ffd60a"], "secondary-foreground": ["#1c1030", "#1c1030"], muted: ["#f4effa", "#2a1d49"], "muted-foreground": ["#33254a", "#e2d8f2"],
    accent: ["#b8f3ee", "#0b5752"], mark: ["#ffe96b", "#5c4a00"], destructive: ["#b01030", "#ff9aa6"], "destructive-foreground": ["#ffffff", "#30040c"],
    border: ["#e4d9f2", "#46336e"], input: ["#7e6d9c", "#917db8"], ring: ["#6a1fc2", "#e2ccff"],
    ground: [`${splash(["#ff5fa8", "#1fd6c6", "#ffd60a", "#ff9a3c"])} center / cover no-repeat`, `${splash(["#96125a", "#005f5a", "#6b4a00", "#8a2f10"])} center / cover no-repeat`],
    font: '"Figtree", sans-serif', "font-display": '"Syne", sans-serif', "display-weight": 800, "display-size": 0.86, radius: "1.25rem",
    shadow: ["0 14px 34px -10px rgb(106 31 194 / 0.28)", "0 14px 34px -10px rgb(0 0 0 / 0.7)"], line: "1px", lift: ["0 6px 16px -4px rgb(106 31 194 / 0.35)", "none"],
  },
  hazard: {
    background: "#0c0c0c", foreground: "#fff200", card: "#171717", "card-foreground": "#fafae6", popover: "#1f1f1f", "popover-foreground": "#fafae6",
    primary: "#fff200", "primary-foreground": "#0c0c0c", secondary: "#fafae6", "secondary-foreground": "#0c0c0c", muted: "#242424", "muted-foreground": "#c9c9b4",
    accent: "#3a3700", "accent-foreground": "#fafae6", mark: "#4f4a00", destructive: "#ff8a75", "destructive-foreground": "#240500", border: "#fff200", input: "#a8a47a", ring: "#ffffff",
    ground: "repeating-linear-gradient(135deg, #fff200 0 18px, #0c0c0c 18px 36px) right / 3.4% 100% no-repeat",
    font: '"Space Grotesk", sans-serif', "font-display": '"JetBrains Mono", monospace', "display-weight": 800, "display-size": 0.86, radius: "0.25rem", shadow: "none", line: "2px", lift: "none",
  },
  matchbox: {
    background: ["#ffcb2e", "#14174d"], foreground: ["#161a55", "#fff4d2"], card: ["#fff6de", "#1e2270"], popover: ["#fffaec", "#282d86"],
    primary: ["#c4210f", "#ff6a4d"], "primary-foreground": ["#fff8e6", "#14174d"], "primary-ink": ["#941607", "#ff9a82"],
    secondary: ["#07472a", "#ffcb2e"], "secondary-foreground": ["#fff8e6", "#14174d"], muted: ["#ffe08a", "#1b1f63"], "muted-foreground": ["#3a3c6e", "#d3d2ea"],
    accent: ["#ffb3a0", "#7a2415"], mark: ["#ffb3a0", "#7a2415"], destructive: ["#8f1030", "#ffb0a0"], "destructive-foreground": ["#fff8e6", "#2e0b08"],
    border: ["#161a55", "#ffcb2e"], input: ["#161a55", "#fff4d2"], ring: ["#161a55", "#fff4d2"],
    ground: ["repeating-conic-gradient(from 0deg at 50% 118%, #ffcb2e 0 5deg, #ffb60f 5deg 10deg)", "repeating-conic-gradient(from 0deg at 50% 118%, #14174d 0 5deg, #1c2066 5deg 10deg)"],
    font: '"Bricolage Grotesque", sans-serif', "font-display": '"Bricolage Grotesque", sans-serif', "display-weight": 800, "display-size": 1.08, radius: "0.625rem",
    shadow: ["6px 6px 0 #c4210f", "6px 6px 0 #ff6a4d"], line: "2.5px", lift: ["0 0 0 2.5px #161a55, 3px 3px 0 2.5px #161a55", "0 0 0 2.5px #0b0d33, 3px 3px 0 2.5px #fff4d2"],
  },
  dango: {
    background: ["#dff0d0", "#1b2a1d"], foreground: ["#3b1f33", "#fbeef2"], card: ["#fffdf9", "#28392a"], popover: ["#ffffff", "#324634"],
    primary: ["#ffa9c6", "#ffa9c6"], "primary-foreground": ["#4a0f2e", "#4a0f2e"], "primary-ink": ["#a02560", "#ffb6cf"],
    secondary: ["#c2e59c", "#c2e59c"], "secondary-foreground": ["#23350f", "#23350f"], muted: ["#eef7e4", "#223324"], "muted-foreground": ["#60495a", "#cdd9c8"],
    accent: ["#ffe1ec", "#573045"], mark: ["#fff0b8", "#51491c"], destructive: ["#ad1f3f", "#ff9fae"], "destructive-foreground": ["#fff7f8", "#30040c"],
    border: ["#fffdf9", "#3a5040"], input: ["#8b7384", "#8ea68c"], ring: ["#a02560", "#ffd3e1"],
    ground: ["radial-gradient(130% 90% at 0% 0%, #ffdbe7 0, transparent 62%), radial-gradient(120% 90% at 100% 0%, #fffdf6 0, transparent 60%)", "radial-gradient(130% 90% at 0% 0%, #4b2a3c 0, transparent 62%)"],
    font: '"Figtree", sans-serif', "font-display": '"Itim", cursive', "display-weight": 400, "display-size": 1.12, radius: "1.5rem",
    shadow: ["inset 0 -6px 14px rgb(74 15 46 / 0.06), 0 18px 34px -14px rgb(74 15 46 / 0.24)", "inset 0 1px 0 rgb(255 255 255 / 0.08), 0 18px 34px -14px rgb(0 0 0 / 0.7)"], line: "1px",
    lift: "inset 0 3px 3px rgb(255 255 255 / 0.65), inset 0 -4px 6px rgb(74 15 46 / 0.16), 0 6px 12px -4px rgb(74 15 46 / 0.3)",
  },
  cyanotype: {
    background: ["#f3f0e4", "#0e3a80"], foreground: ["#0f2f66", "#f6f8ff"], card: ["#fbf9f1", "#0a2c66"], popover: ["#ffffff", "#0c3375"],
    primary: ["#12418f", "#f6f8ff"], "primary-foreground": ["#fbf9f1", "#0a2c66"], secondary: ["#d3e0f2", "#2558a8"], "secondary-foreground": ["#0f2f66", "#f6f8ff"],
    muted: ["#e7e8e3", "#0c3375"], "muted-foreground": ["#3a5583", "#e2ebfb"], accent: ["#dfe8f3", "#1d4f9f"], mark: ["#cfe0f7", "#2759a6"],
    destructive: ["#9c2a2a", "#ffc0b8"], "destructive-foreground": ["#fffafa", "#3a0b08"], border: ["#9db2d3", "#6f9adb"], input: ["#5f7cab", "#8fb1e6"], ring: ["#12418f", "#ffffff"],
    ground: [`${plate(["#cbdaee", "#dbe4ee"])} right center / cover no-repeat`, `${plate(["#2f66b8", "#1f529f"])} right center / cover no-repeat, radial-gradient(120% 100% at 60% 40%, #13458f, #0a2f6c)`],
    font: '"Literata", serif', "font-display": '"Instrument Serif", serif', "display-weight": 400, "display-size": 1.28, radius: "0.375rem", shadow: "none", line: "1px", lift: "none",
  },
  seventies: {
    background: ["#f8ead0", "#24140d"], foreground: ["#2c150c", "#fdeed5"], card: ["#fffaf0", "#332016"], popover: ["#fffdf8", "#40291d"],
    primary: ["#8f2d10", "#ffb35c"], "primary-foreground": ["#fff6e6", "#2c150c"], "primary-ink": ["#5f1c08", "#ffd3a0"], secondary: ["#f7c548", "#1f6b62"], "secondary-foreground": ["#2c150c", "#fdeed5"],
    muted: ["#f0dcb8", "#3a2418"], "muted-foreground": ["#53301f", "#f0dfc6"], accent: ["#fbd9b0", "#5e3517"], mark: ["#fbe08c", "#5e4710"],
    destructive: ["#a3182a", "#ff9f94"], "destructive-foreground": ["#fff6f0", "#2e0b08"], border: ["#e2c79a", "#5c3d2b"], input: ["#8a6645", "#a98663"], ring: ["#8f2d10", "#ffd9a6"],
    ground: [arcs(["#f7c548", "#f7a23f", "#f58a4e", "#f28c78", "#86c9bb"]), arcs(["#805000", "#8f420c", "#93331d", "#862841", "#1d655c"])],
    fill: ["linear-gradient(0deg, #f7c548 0 5%, #f7a23f 0 10%, #ee6a3a 0 15%, transparent 0)", "linear-gradient(0deg, #2a8a7d 0 5%, #e2543a 0 10%, #f58a4e 0 15%, transparent 0)"],
    font: '"Public Sans", sans-serif', "font-display": '"Fraunces", serif', "display-weight": 900, "display-size": 1.05, radius: "0.875rem", shadow: "none", line: "1px", lift: "none",
  },
  courtyard: {
    background: ["#ad1156", "#5e0d38"], foreground: ["#ffffff", "#fff3f7"], card: ["#1f3fae", "#1a2a78"], popover: ["#1a3594", "#22348f"],
    primary: ["#ffc21a", "#ffc21a"], "primary-foreground": ["#2a0a1e", "#2a0a1e"], "primary-ink": ["#fff0c2", "#ffd25a"], secondary: ["#a83200", "#9c3208"], "secondary-foreground": ["#ffffff", "#ffffff"],
    muted: ["#8f0c46", "#4a0a2c"], "muted-foreground": ["#fff5f9", "#f3c9da"], accent: ["#5b1a8c", "#4c1a78"], mark: ["#8a4300", "#7a3f00"],
    destructive: ["#ffd0c4", "#ffb9aa"], "destructive-foreground": ["#3a0b08", "#3a0b08"], border: ["#1f3fae", "#1a2a78"], input: ["#b9c6ff", "#a9b4ee"], ring: ["#ffffff", "#ffffff"],
    ground: ["linear-gradient(118deg, #d01a68 0 58%, #980d4b 58.1%)", "linear-gradient(118deg, #6b1041 0 58%, #470a2b 58.1%)"],
    font: '"Geist", sans-serif', "font-display": '"Unbounded", sans-serif', "display-weight": 800, "display-size": 0.82, radius: "0.5rem", shadow: "none", line: "1px", lift: "none",
  },
};

export function getCss(name) {
  const look = looks[name], has = (k) => k in look, all = { ...look };
  for (const s of ["card", "popover", "accent"]) if (!has(`${s}-foreground`)) all[`${s}-foreground`] = look.foreground;
  const lines = Object.entries(all).map(([k, v]) => {
    let value = Array.isArray(v) ? v : [v, v];
    const isColor = /^#[0-9a-f]{6}$/.test(value[0]);
    return isColor || value[0] === value[1] ? [`  --${k}: ${isColor ? ld(...value) : value[0]};`] : null;
  });
  // light-dark() only takes colours, so an image or a shadow needs both blocks.
  const two = Object.entries(all).filter(([, v]) => Array.isArray(v) && !/^#[0-9a-f]{6}$/.test(v[0]));
  const block = (i) => two.map(([k, v]) => `  --${k}: ${v[i]};`).join("\n");
  const own = lines.filter(Boolean).flat().join("\n");
  const dark = two.length ? `\n\n:where(.dark) [data-look="${name}"],\n[data-look="${name}"].dark,\n[data-look="${name}"] .dark {\n${block(1)}\n}\n\n[data-look="${name}"].light,\n[data-look="${name}"] .light {\n${block(0)}\n}` : "";
  return `[data-look="${name}"] {\n${own}\n${block(0)}\n  --duration: 200ms;\n  --ease: cubic-bezier(0.22, 1, 0.36, 1);\n}${dark}\n`;
}
if (process.argv[1]?.endsWith("gen.mjs")) for (const name of Object.keys(looks)) writeFileSync(new URL(`${name}.css`, out), getCss(name));
